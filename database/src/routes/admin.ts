import { Router } from 'express';
import { getRelativeDateKey } from '../lib/defaults.js';
import { prisma } from '../lib/prisma.js';
import {
  adminPatternPatchSchema,
  adminPatternSchema,
  adminPromptPatchSchema,
  adminPromptSchema,
  adminWaitlistPatchSchema,
  validateBody,
} from '../lib/validation.js';
import { requireAdmin } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get('/overview', async (_req, res) => {
  try {
    const [
      totalUsers,
      totalCheckIns,
      totalJournals,
      breathAgg,
      totalWaitlist,
      newWaitlist,
      allCheckIns,
      recentCheckIns,
      recentJournals,
      recentBreath,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.moodCheckIn.count(),
      prisma.journalEntry.count(),
      prisma.breathSessionLog.aggregate({ _sum: { minutes: true, cyclesCompleted: true } }),
      prisma.waitlistLead.count(),
      prisma.waitlistLead.count({ where: { status: 'new' } }),
      prisma.moodCheckIn.findMany({ select: { mood: true } }),
      prisma.moodCheckIn.findMany({ select: { dateKey: true } }),
      prisma.journalEntry.findMany({ select: { dateKey: true } }),
      prisma.breathSessionLog.findMany({ select: { dateKey: true, minutes: true } }),
    ]);

    const moodBreakdown: Record<string, number> = {
      calm: 0,
      grounded: 0,
      tender: 0,
      scattered: 0,
      heavy: 0,
    };
    for (const item of allCheckIns) {
      moodBreakdown[item.mood] = (moodBreakdown[item.mood] ?? 0) + 1;
    }

    const dailyTrend = Array.from({ length: 7 }, (_, idx) => {
      const daysAgo = 6 - idx;
      const dateKey = getRelativeDateKey(daysAgo);
      const checkIns = recentCheckIns.filter((c) => c.dateKey === dateKey).length;
      const journals = recentJournals.filter((j) => j.dateKey === dateKey).length;
      const breathMinutes = recentBreath
        .filter((b) => b.dateKey === dateKey)
        .reduce((sum, b) => sum + b.minutes, 0);

      return {
        dateKey,
        label: dateKey.slice(5),
        checkIns,
        journals,
        breathMinutes,
      };
    });

    res.json({
      kpis: {
        totalUsers,
        totalCheckIns,
        totalJournals,
        totalBreathMinutes: breathAgg._sum.minutes ?? 0,
        totalBreathCycles: breathAgg._sum.cyclesCompleted ?? 0,
        totalWaitlist,
        newWaitlist,
      },
      moodBreakdown,
      dailyTrend,
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({ error: 'Unable to load overview analytics.' });
  }
});

adminRouter.get('/users', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            checkIns: true,
            journalEntries: true,
            breathLogs: true,
          },
        },
      },
    });

    res.json({
      users: users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name || 'Anonymous Member',
        role: u.role,
        intention: u.intention,
        dailyGoalMinutes: u.dailyGoalMinutes,
        hasCompletedOnboarding: u.hasCompletedOnboarding,
        createdAt: u.createdAt.toISOString(),
        counts: u._count,
      })),
    });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ error: 'Unable to load users.' });
  }
});

adminRouter.get('/content', async (_req, res) => {
  try {
    const [patterns, prompts] = await Promise.all([
      prisma.breathingPatternContent.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.journalPromptContent.findMany({ orderBy: { createdAt: 'asc' } }),
    ]);
    res.json({ patterns, prompts });
  } catch (error) {
    console.error('Admin content error:', error);
    res.status(500).json({ error: 'Unable to load CMS content.' });
  }
});

adminRouter.post('/content/prompts', validateBody(adminPromptSchema), async (req, res) => {
  try {
    const { promptText, category } = req.body as { promptText: string; category: string };
    const created = await prisma.journalPromptContent.create({
      data: { promptText, category, isActive: true },
    });
    res.status(201).json(created);
  } catch (error) {
    console.error('Create prompt error:', error);
    res.status(500).json({ error: 'Unable to add prompt (it may already exist).' });
  }
});

adminRouter.patch('/content/prompts/:id', validateBody(adminPromptPatchSchema), async (req, res) => {
  try {
    const { isActive, promptText } = req.body as { isActive?: boolean; promptText?: string };
    const updated = await prisma.journalPromptContent.update({
      where: { id: String(req.params.id) },
      data: {
        ...(isActive !== undefined ? { isActive } : {}),
        ...(promptText !== undefined ? { promptText } : {}),
      },
    });
    res.json(updated);
  } catch (error) {
    console.error('Update prompt error:', error);
    res.status(500).json({ error: 'Unable to update prompt.' });
  }
});

adminRouter.delete('/content/prompts/:id', async (req, res) => {
  try {
    await prisma.journalPromptContent.delete({ where: { id: String(req.params.id) } });
    res.status(204).send();
  } catch (error) {
    console.error('Delete prompt error:', error);
    res.status(500).json({ error: 'Unable to delete prompt.' });
  }
});

adminRouter.post('/content/patterns', validateBody(adminPatternSchema), async (req, res) => {
  try {
    const {
      name,
      slug: rawSlug,
      description,
      bestFor,
      inhaleSec,
      holdTopSec,
      exhaleSec,
      holdBottomSec,
      defaultCycles,
    } = req.body as {
      name: string;
      slug?: string;
      description: string;
      bestFor: string;
      inhaleSec: number;
      holdTopSec: number;
      exhaleSec: number;
      holdBottomSec: number;
      defaultCycles: number;
    };

    const slug =
      (rawSlug || name)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-') || `pattern-${Date.now()}`;

    const parts = [inhaleSec, holdTopSec, exhaleSec, holdBottomSec].filter((s, idx) =>
      idx === 0 || idx === 2 ? true : s > 0
    );
    const cadenceLabel = parts.map((s) => `${s}s`).join(' · ');

    const created = await prisma.breathingPatternContent.create({
      data: {
        slug,
        name,
        cadenceLabel,
        description,
        bestFor,
        inhaleSec,
        holdTopSec,
        exhaleSec,
        holdBottomSec,
        defaultCycles,
        isActive: true,
      },
    });
    res.status(201).json(created);
  } catch (error) {
    console.error('Create pattern error:', error);
    res.status(500).json({ error: 'Unable to create breathing pattern.' });
  }
});

adminRouter.patch(
  '/content/patterns/:id',
  validateBody(adminPatternPatchSchema),
  async (req, res) => {
    try {
      const { isActive } = req.body as { isActive: boolean };
      const updated = await prisma.breathingPatternContent.update({
        where: { id: String(req.params.id) },
        data: { isActive },
      });
      res.json(updated);
    } catch (error) {
      console.error('Update pattern error:', error);
      res.status(500).json({ error: 'Unable to update breathing pattern.' });
    }
  }
);

adminRouter.get('/waitlist', async (_req, res) => {
  try {
    const leads = await prisma.waitlistLead.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ leads });
  } catch (error) {
    console.error('Admin waitlist error:', error);
    res.status(500).json({ error: 'Unable to load waitlist leads.' });
  }
});

adminRouter.patch('/waitlist/:id', validateBody(adminWaitlistPatchSchema), async (req, res) => {
  try {
    const { status } = req.body as { status: 'new' | 'invited' | 'onboarded' };
    const updated = await prisma.waitlistLead.update({
      where: { id: String(req.params.id) },
      data: { status },
    });
    res.json(updated);
  } catch (error) {
    console.error('Update waitlist error:', error);
    res.status(500).json({ error: 'Unable to update lead status.' });
  }
});
