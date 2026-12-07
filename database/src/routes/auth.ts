import { Router } from 'express';
import { hashPassword, signToken, verifyPassword } from '../lib/auth.js';
import { DEFAULT_WIND_DOWN_TASKS } from '../lib/defaults.js';
import { prisma } from '../lib/prisma.js';
import { loginSchema, registerSchema, validateBody } from '../lib/validation.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { createAuthLimiter } from '../middleware/rateLimit.js';

export const authRouter = Router();
const authLimiter = createAuthLimiter();

function serializeUser(user: {
  id: string;
  email: string;
  name: string;
  role: string;
  intention: string;
  dailyGoalMinutes: number;
  darkMode: boolean;
  hasCompletedOnboarding: boolean;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    intention: user.intention,
    dailyGoalMinutes: user.dailyGoalMinutes,
    darkMode: user.darkMode,
    hasCompletedOnboarding: user.hasCompletedOnboarding,
  };
}

authRouter.post('/register', authLimiter, validateBody(registerSchema), async (req, res) => {
  try {
    const { email, password, name } = req.body as {
      email: string;
      password: string;
      name: string;
    };

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: hashPassword(password),
        name,
        role: 'member',
        windDownTasks: {
          create: DEFAULT_WIND_DOWN_TASKS,
        },
      },
    });

    const token = signToken(user);
    res.status(201).json({ token, user: serializeUser(user) });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Unable to create account.' });
  }
});

authRouter.post('/login', authLimiter, validateBody(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body as { email: string; password: string };

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken(user);
    res.json({ token, user: serializeUser(user) });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Unable to sign in.' });
  }
});

authRouter.post('/demo', async (_req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { email: 'maya@mindnest.app' } });
    if (!user) {
      res.status(404).json({ error: 'Demo account is not seeded yet. Run npm run seed in database/.' });
      return;
    }
    const token = signToken(user);
    res.json({ token, user: serializeUser(user) });
  } catch (error) {
    console.error('Demo auth error:', error);
    res.status(500).json({ error: 'Unable to load demo account.' });
  }
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: serializeUser(user) });
  } catch (error) {
    console.error('Auth me error:', error);
    res.status(500).json({ error: 'Unable to verify session.' });
  }
});
