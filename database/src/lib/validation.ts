import { NextFunction, Request, Response } from 'express';
import { z, ZodSchema } from 'zod';

const MOODS = ['calm', 'grounded', 'tender', 'scattered', 'heavy'] as const;
const INTENTIONS = ['overthinking', 'rest', 'focus', 'grounding'] as const;
const PROMPT_CATEGORIES = ['reflection', 'gratitude', 'compassion', 'somatic', 'release'] as const;
const WAITLIST_STATUSES = ['new', 'invited', 'onboarded'] as const;
const dateKeyRegex = /^\d{4}-\d{2}-\d{2}$/;

export const registerSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  name: z.string().trim().max(60).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

export const preferencesSchema = z.object({
  name: z.string().trim().max(60).optional(),
  intention: z.enum(INTENTIONS).optional(),
  dailyGoalMinutes: z.coerce.number().int().min(1).max(60).optional(),
  hasCompletedOnboarding: z.boolean().optional(),
  darkMode: z.boolean().optional(),
});

export const checkInSchema = z.object({
  mood: z.enum(MOODS, { errorMap: () => ({ message: 'Invalid mood selection.' }) }),
  note: z.string().trim().max(500).optional().default(''),
  dateKey: z.string().regex(dateKeyRegex).optional(),
});

export const journalCreateSchema = z.object({
  title: z.string().trim().max(140).optional().default(''),
  content: z.string().trim().min(1, 'Journal content cannot be empty.').max(10000),
  mood: z.enum(MOODS).optional().default('grounded'),
  promptUsed: z.string().trim().max(400).optional(),
  dateKey: z.string().regex(dateKeyRegex).optional(),
});

export const journalUpdateSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  content: z.string().trim().min(1).max(10000).optional(),
  mood: z.enum(MOODS).optional(),
});

export const breathLogSchema = z.object({
  patternId: z.string().trim().min(1).max(64),
  patternName: z.string().trim().min(1).max(100),
  minutes: z.coerce.number().int().min(1).max(180),
  cyclesCompleted: z.coerce.number().int().min(1).max(100),
  dateKey: z.string().regex(dateKeyRegex).optional(),
});

export const waitlistSchema = z.object({
  name: z.string().trim().min(1, 'Please share your name.').max(80),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  intention: z.enum(INTENTIONS).optional().default('overthinking'),
});

export const adminPromptSchema = z.object({
  promptText: z.string().trim().min(5, 'Prompt must be at least 5 characters.').max(400),
  category: z.enum(PROMPT_CATEGORIES).optional().default('reflection'),
});

export const adminPromptPatchSchema = z.object({
  isActive: z.boolean().optional(),
  promptText: z.string().trim().min(5).max(400).optional(),
});

export const adminPatternSchema = z.object({
  slug: z.string().trim().max(64).optional(),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(300),
  bestFor: z.string().trim().max(120).optional().default('Daily calm'),
  inhaleSec: z.coerce.number().int().min(1).max(20),
  holdTopSec: z.coerce.number().int().min(0).max(20).optional().default(0),
  exhaleSec: z.coerce.number().int().min(1).max(20),
  holdBottomSec: z.coerce.number().int().min(0).max(20).optional().default(0),
  defaultCycles: z.coerce.number().int().min(1).max(20).optional().default(4),
});

export const adminPatternPatchSchema = z.object({
  isActive: z.boolean(),
});

export const adminWaitlistPatchSchema = z.object({
  status: z.enum(WAITLIST_STATUSES),
});

/** Express middleware validating `req.body` against a Zod schema and replacing it with parsed output. */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: firstIssue?.message || 'Invalid request payload.',
        details: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
      return;
    }
    req.body = parsed.data;
    next();
  };
}
