import express from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { hashPassword } from '../src/lib/auth.js';
import { DEFAULT_WIND_DOWN_TASKS } from '../src/lib/defaults.js';
import { prisma } from '../src/lib/prisma.js';
import { createAuthLimiter } from '../src/middleware/rateLimit.js';

const app = createApp();

describe('MindNest Database & REST API Integration Suite', () => {
  let memberToken = '';
  let secondMemberToken = '';
  let adminToken = '';
  let createdJournalId = '';

  beforeAll(async () => {
    await prisma.breathingPatternContent.create({
      data: {
        slug: 'box',
        name: 'Box Breathing',
        cadenceLabel: '4s · 4s · 4s · 4s',
        description: 'Equal inhale, hold, exhale, and rest.',
        bestFor: 'Midday calm',
        inhaleSec: 4,
        holdTopSec: 4,
        exhaleSec: 4,
        holdBottomSec: 4,
        defaultCycles: 4,
      },
    });

    await prisma.journalPromptContent.create({
      data: {
        promptText: 'What feels heavy right now that you can set down?',
        category: 'release',
      },
    });

    await prisma.user.create({
      data: {
        email: 'admin@mindnest.app',
        passwordHash: hashPassword('admin123'),
        name: 'Curator',
        role: 'admin',
        hasCompletedOnboarding: true,
        windDownTasks: { create: DEFAULT_WIND_DOWN_TASKS },
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns healthy status and database connection on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('exposes public community metrics on GET /api/public/stats without auth', async () => {
    const res = await request(app).get('/api/public/stats');
    expect(res.status).toBe(200);
    expect(res.body.activePatterns).toBe(1);
    expect(typeof res.body.checkInsCount).toBe('number');
  });

  it('validates waitlist payload with Zod on POST /api/public/waitlist', async () => {
    const bad = await request(app)
      .post('/api/public/waitlist')
      .send({ name: '', email: 'not-an-email' });
    expect(bad.status).toBe(400);
    expect(bad.body.error).toBeTruthy();

    const good = await request(app)
      .post('/api/public/waitlist')
      .send({ name: 'Jordan Lee', email: 'jordan@example.com', intention: 'focus' });
    expect(good.status).toBe(201);
    expect(good.body.email).toBe('jordan@example.com');
    expect(good.body.status).toBe('new');
  });

  it('registers new members, rejects short passwords, and prevents duplicate emails', async () => {
    const weak = await request(app)
      .post('/api/auth/register')
      .send({ email: 'short@test.com', password: '123' });
    expect(weak.status).toBe(400);

    const res1 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alex', email: 'alex@test.com', password: 'password123' });
    expect(res1.status).toBe(201);
    expect(res1.body.token).toBeTruthy();
    memberToken = res1.body.token;

    const dup = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alex2', email: 'alex@test.com', password: 'password123' });
    expect(dup.status).toBe(409);

    const res2 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Sam', email: 'sam@test.com', password: 'password123' });
    expect(res2.status).toBe(201);
    secondMemberToken = res2.body.token;
  });

  it('rejects invalid credentials and signs in valid member & admin', async () => {
    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex@test.com', password: 'wrong-password' });
    expect(bad.status).toBe(401);

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@mindnest.app', password: 'admin123' });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');
    adminToken = adminLogin.body.token;
  });

  it('blocks unauthenticated access to protected app routes with 401', async () => {
    const res = await request(app).get('/api/bootstrap');
    expect(res.status).toBe(401);
  });

  it('hydrates preferences, wind-down checklist, and CMS content on GET /api/bootstrap', async () => {
    const res = await request(app)
      .get('/api/bootstrap')
      .set('Authorization', `Bearer ${memberToken}`);
    expect(res.status).toBe(200);
    expect(res.body.preferences.name).toBe('Alex');
    expect(res.body.windDownTasks).toHaveLength(4);
    expect(res.body.cms.breathingPatterns).toHaveLength(1);
    expect(res.body.cms.journalPrompts).toHaveLength(1);
  });

  it('validates mood enum and logs check-in on POST /api/checkins', async () => {
    const invalid = await request(app)
      .post('/api/checkins')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ mood: 'hyper', note: 'invalid mood' });
    expect(invalid.status).toBe(400);

    const created = await request(app)
      .post('/api/checkins')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ mood: 'calm', note: 'Quiet morning tea' });
    expect(created.status).toBe(201);
    expect(created.body.mood).toBe('calm');
  });

  it('enforces journal CRUD and per-user ownership isolation', async () => {
    const created = await request(app)
      .post('/api/journal')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ title: 'Evening pause', content: 'Letting go of today', mood: 'grounded' });
    expect(created.status).toBe(201);
    createdJournalId = created.body.id;

    // Another user cannot edit or delete Alex's journal entry
    const forbiddenEdit = await request(app)
      .patch(`/api/journal/${createdJournalId}`)
      .set('Authorization', `Bearer ${secondMemberToken}`)
      .send({ title: 'Tampered' });
    expect(forbiddenEdit.status).toBe(404);

    const forbiddenDelete = await request(app)
      .delete(`/api/journal/${createdJournalId}`)
      .set('Authorization', `Bearer ${secondMemberToken}`);
    expect(forbiddenDelete.status).toBe(404);

    const ownerEdit = await request(app)
      .patch(`/api/journal/${createdJournalId}`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ title: 'Updated evening pause' });
    expect(ownerEdit.status).toBe(200);
    expect(ownerEdit.body.title).toBe('Updated evening pause');
  });

  it('logs breathing sessions and generates a gentle reflection', async () => {
    const badBreath = await request(app)
      .post('/api/breath-logs')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ patternId: 'box', patternName: 'Box Breathing', minutes: 0, cyclesCompleted: 4 });
    expect(badBreath.status).toBe(400);

    const goodBreath = await request(app)
      .post('/api/breath-logs')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ patternId: 'box', patternName: 'Box Breathing', minutes: 4, cyclesCompleted: 4 });
    expect(goodBreath.status).toBe(201);

    const insight = await request(app)
      .post('/api/insights')
      .set('Authorization', `Bearer ${memberToken}`);
    expect(insight.status).toBe(200);
    expect(typeof insight.body.reflection).toBe('string');
    expect(insight.body.reflection.length).toBeGreaterThan(10);
  });

  it('enforces Admin RBAC (403 for members) and syncs CMS prompts from admin to app', async () => {
    const memberBlocked = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${memberToken}`);
    expect(memberBlocked.status).toBe(403);

    const overview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(overview.status).toBe(200);
    expect(overview.body.kpis.totalCheckIns).toBe(1);
    expect(overview.body.kpis.totalWaitlist).toBe(1);

    const publishPrompt = await request(app)
      .post('/api/admin/content/prompts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        promptText: 'What small boundary protected your peace today?',
        category: 'reflection',
      });
    expect(publishPrompt.status).toBe(201);

    const memberBootstrap = await request(app)
      .get('/api/bootstrap')
      .set('Authorization', `Bearer ${memberToken}`);
    expect(memberBootstrap.status).toBe(200);
    expect(memberBootstrap.body.cms.journalPrompts).toContain(
      'What small boundary protected your peace today?'
    );
  });

  it('throttles repeated auth attempts with HTTP 429 rate limiting', async () => {
    const limitedApp = express();
    limitedApp.post('/limited-login', createAuthLimiter(2), (_req, res) => {
      res.status(200).json({ ok: true });
    });

    expect((await request(limitedApp).post('/limited-login')).status).toBe(200);
    expect((await request(limitedApp).post('/limited-login')).status).toBe(200);
    const blocked = await request(limitedApp).post('/limited-login');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toContain('Too many authentication attempts');
  });
});
