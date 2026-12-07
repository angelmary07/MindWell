import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { validateBody, waitlistSchema } from '../lib/validation.js';
import { createPublicWriteLimiter } from '../middleware/rateLimit.js';

export const publicRouter = Router();
const waitlistLimiter = createPublicWriteLimiter();

publicRouter.get('/stats', async (_req, res) => {
  try {
    const [membersCount, checkInsCount, journalsCount, breathAgg, patternCount] = await Promise.all([
      prisma.user.count({ where: { role: 'member' } }),
      prisma.moodCheckIn.count(),
      prisma.journalEntry.count(),
      prisma.breathSessionLog.aggregate({ _sum: { minutes: true } }),
      prisma.breathingPatternContent.count({ where: { isActive: true } }),
    ]);

    res.json({
      membersCount,
      checkInsCount,
      journalsCount,
      mindfulMinutes: breathAgg._sum.minutes ?? 0,
      activePatterns: patternCount,
    });
  } catch (error) {
    console.error('Public stats error:', error);
    res.status(500).json({ error: 'Unable to load community metrics.' });
  }
});

publicRouter.post('/waitlist', waitlistLimiter, validateBody(waitlistSchema), async (req, res) => {
  try {
    const { name, email, intention } = req.body as {
      name: string;
      email: string;
      intention: string;
    };

    const lead = await prisma.waitlistLead.upsert({
      where: { email },
      update: { name, intention },
      create: { name, email, intention, source: 'website', status: 'new' },
    });

    res.status(201).json({
      id: lead.id,
      name: lead.name,
      email: lead.email,
      intention: lead.intention,
      status: lead.status,
    });
  } catch (error) {
    console.error('Waitlist signup error:', error);
    res.status(500).json({ error: 'Unable to join waitlist right now.' });
  }
});
