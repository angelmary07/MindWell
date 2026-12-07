import { Router } from 'express';
import { DEFAULT_WIND_DOWN_TASKS, getDateKey } from '../lib/defaults.js';
import { generateGentleReflection } from '../lib/insights.js';
import { prisma } from '../lib/prisma.js';
import {
  breathLogSchema,
  checkInSchema,
  journalCreateSchema,
  journalUpdateSchema,
  preferencesSchema,
  validateBody,
} from '../lib/validation.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';

export const appRouter = Router();

appRouter.use(requireAuth);

appRouter.get('/bootstrap', async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.sub;
    const [user, checkIns, journalEntries, breathLogs, windDownTasks, patterns, prompts] =
      await Promise.all([
        prisma.user.findUnique({ where: { id: userId } }),
        prisma.moodCheckIn.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
        prisma.journalEntry.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
        prisma.breathSessionLog.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
        prisma.windDownTaskState.findMany({ where: { userId }, orderBy: { sortOrder: 'asc' } }),
        prisma.breathingPatternContent.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        }),
        prisma.journalPromptContent.findMany({
          where: { isActive: true },
          orderBy: { createdAt: 'asc' },
        }),
      ]);

    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    let finalWindDown = windDownTasks;
    if (finalWindDown.length === 0) {
      await prisma.windDownTaskState.createMany({
        data: DEFAULT_WIND_DOWN_TASKS.map((t) => ({ ...t, userId })),
      });
      finalWindDown = await prisma.windDownTaskState.findMany({
        where: { userId },
        orderBy: { sortOrder: 'asc' },
      });
    }

    res.json({
      preferences: {
        name: user.name,
        intention: user.intention,
        dailyGoalMinutes: user.dailyGoalMinutes,
        hasCompletedOnboarding: user.hasCompletedOnboarding,
        darkMode: user.darkMode,
      },
      checkIns: checkIns.map((c) => ({
        id: c.id,
        mood: c.mood,
        note: c.note,
        timestamp: c.createdAt.toISOString(),
        dateKey: c.dateKey,
      })),
      journalEntries: journalEntries.map((j) => ({
        id: j.id,
        title: j.title,
        content: j.content,
        promptUsed: j.promptUsed ?? undefined,
        mood: j.mood,
        createdAt: j.createdAt.toISOString(),
        dateKey: j.dateKey,
      })),
      breathLogs: breathLogs.map((b) => ({
        id: b.id,
        patternId: b.patternId,
        patternName: b.patternName,
        minutes: b.minutes,
        cyclesCompleted: b.cyclesCompleted,
        timestamp: b.createdAt.toISOString(),
        dateKey: b.dateKey,
      })),
      windDownTasks: finalWindDown.map((w) => ({
        id: w.taskId,
        label: w.label,
        detail: w.detail,
        completed: w.completed,
      })),
      cms: {
        breathingPatterns: patterns.map((p) => ({
          id: p.slug,
          name: p.name,
          cadenceLabel: p.cadenceLabel,
          description: p.description,
          bestFor: p.bestFor,
          phases: {
            inhale: p.inhaleSec,
            holdTop: p.holdTopSec,
            exhale: p.exhaleSec,
            holdBottom: p.holdBottomSec,
          },
          defaultCycles: p.defaultCycles,
        })),
        journalPrompts: prompts.map((pr) => pr.promptText),
      },
    });
  } catch (error) {
    console.error('Bootstrap error:', error);
    res.status(500).json({ error: 'Failed to load workspace data.' });
  }
});

appRouter.patch(
  '/preferences',
  validateBody(preferencesSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.sub;
      const { name, intention, dailyGoalMinutes, hasCompletedOnboarding, darkMode } = req.body;

      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(name !== undefined ? { name } : {}),
          ...(intention !== undefined ? { intention } : {}),
          ...(dailyGoalMinutes !== undefined ? { dailyGoalMinutes } : {}),
          ...(hasCompletedOnboarding !== undefined ? { hasCompletedOnboarding } : {}),
          ...(darkMode !== undefined ? { darkMode } : {}),
        },
      });

      res.json({
        preferences: {
          name: updated.name,
          intention: updated.intention,
          dailyGoalMinutes: updated.dailyGoalMinutes,
          hasCompletedOnboarding: updated.hasCompletedOnboarding,
          darkMode: updated.darkMode,
        },
      });
    } catch (error) {
      console.error('Update preferences error:', error);
      res.status(500).json({ error: 'Unable to update preferences.' });
    }
  }
);

appRouter.post(
  '/checkins',
  validateBody(checkInSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.sub;
      const { mood, note, dateKey } = req.body as {
        mood: string;
        note: string;
        dateKey?: string;
      };

      const created = await prisma.moodCheckIn.create({
        data: { userId, mood, note, dateKey: dateKey ?? getDateKey() },
      });

      res.status(201).json({
        id: created.id,
        mood: created.mood,
        note: created.note,
        timestamp: created.createdAt.toISOString(),
        dateKey: created.dateKey,
      });
    } catch (error) {
      console.error('Create check-in error:', error);
      res.status(500).json({ error: 'Unable to save mood check-in.' });
    }
  }
);

appRouter.post(
  '/journal',
  validateBody(journalCreateSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.sub;
      const { title, content, mood, promptUsed, dateKey } = req.body as {
        title: string;
        content: string;
        mood: string;
        promptUsed?: string;
        dateKey?: string;
      };

      const created = await prisma.journalEntry.create({
        data: {
          userId,
          title: title || 'Quiet Reflection',
          content,
          mood,
          promptUsed: promptUsed || null,
          dateKey: dateKey ?? getDateKey(),
        },
      });

      res.status(201).json({
        id: created.id,
        title: created.title,
        content: created.content,
        promptUsed: created.promptUsed ?? undefined,
        mood: created.mood,
        createdAt: created.createdAt.toISOString(),
        dateKey: created.dateKey,
      });
    } catch (error) {
      console.error('Create journal error:', error);
      res.status(500).json({ error: 'Unable to save journal entry.' });
    }
  }
);

appRouter.patch(
  '/journal/:id',
  validateBody(journalUpdateSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.sub;
      const id = String(req.params.id);
      const existing = await prisma.journalEntry.findFirst({ where: { id, userId } });
      if (!existing) {
        res.status(404).json({ error: 'Journal entry not found.' });
        return;
      }

      const { title, content, mood } = req.body as {
        title?: string;
        content?: string;
        mood?: string;
      };

      const updated = await prisma.journalEntry.update({
        where: { id },
        data: {
          title: title ?? existing.title,
          content: content ?? existing.content,
          mood: mood ?? existing.mood,
        },
      });

      res.json({
        id: updated.id,
        title: updated.title,
        content: updated.content,
        promptUsed: updated.promptUsed ?? undefined,
        mood: updated.mood,
        createdAt: updated.createdAt.toISOString(),
        dateKey: updated.dateKey,
      });
    } catch (error) {
      console.error('Update journal error:', error);
      res.status(500).json({ error: 'Unable to update journal entry.' });
    }
  }
);

appRouter.delete('/journal/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.sub;
    const id = String(req.params.id);
    const existing = await prisma.journalEntry.findFirst({ where: { id, userId } });
    if (!existing) {
      res.status(404).json({ error: 'Journal entry not found.' });
      return;
    }
    await prisma.journalEntry.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error('Delete journal error:', error);
    res.status(500).json({ error: 'Unable to delete journal entry.' });
  }
});

appRouter.post(
  '/breath-logs',
  validateBody(breathLogSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.sub;
      const { patternId, patternName, minutes, cyclesCompleted, dateKey } = req.body as {
        patternId: string;
        patternName: string;
        minutes: number;
        cyclesCompleted: number;
        dateKey?: string;
      };

      const created = await prisma.breathSessionLog.create({
        data: {
          userId,
          patternId,
          patternName,
          minutes,
          cyclesCompleted,
          dateKey: dateKey ?? getDateKey(),
        },
      });

      res.status(201).json({
        id: created.id,
        patternId: created.patternId,
        patternName: created.patternName,
        minutes: created.minutes,
        cyclesCompleted: created.cyclesCompleted,
        timestamp: created.createdAt.toISOString(),
        dateKey: created.dateKey,
      });
    } catch (error) {
      console.error('Create breath log error:', error);
      res.status(500).json({ error: 'Unable to log breath session.' });
    }
  }
);

appRouter.patch('/winddown/:taskId/toggle', async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.sub;
    const taskId = String(req.params.taskId);
    const existing = await prisma.windDownTaskState.findUnique({
      where: { userId_taskId: { userId, taskId } },
    });
    if (!existing) {
      res.status(404).json({ error: 'Wind-down task not found.' });
      return;
    }

    const updated = await prisma.windDownTaskState.update({
      where: { id: existing.id },
      data: { completed: !existing.completed },
    });

    res.json({
      id: updated.taskId,
      label: updated.label,
      detail: updated.detail,
      completed: updated.completed,
    });
  } catch (error) {
    console.error('Toggle winddown error:', error);
    res.status(500).json({ error: 'Unable to update wind-down task.' });
  }
});

appRouter.post('/winddown/reset', async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.sub;
    await prisma.windDownTaskState.updateMany({
      where: { userId },
      data: { completed: false },
    });
    const tasks = await prisma.windDownTaskState.findMany({
      where: { userId },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({
      windDownTasks: tasks.map((w) => ({
        id: w.taskId,
        label: w.label,
        detail: w.detail,
        completed: w.completed,
      })),
    });
  } catch (error) {
    console.error('Reset winddown error:', error);
    res.status(500).json({ error: 'Unable to reset wind-down checklist.' });
  }
});

appRouter.post('/insights', async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.sub;
    const [user, checkIns, journals, breathAgg] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.moodCheckIn.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.journalEntry.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 3,
      }),
      prisma.breathSessionLog.aggregate({
        where: { userId },
        _sum: { minutes: true },
      }),
    ]);

    const result = await generateGentleReflection({
      userName: user?.name ?? '',
      intention: user?.intention ?? 'overthinking',
      recentMoods: checkIns.map((c) => ({ mood: c.mood, note: c.note })),
      recentJournals: journals.map((j) => ({ title: j.title, content: j.content })),
      totalBreathMinutes: breathAgg._sum.minutes ?? 0,
    });

    res.json(result);
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({ error: 'Unable to generate reflection right now.' });
  }
});
