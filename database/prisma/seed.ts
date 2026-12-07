import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth.js';
import { DEFAULT_WIND_DOWN_TASKS, getRelativeDateKey } from '../src/lib/defaults.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding MindNest database...');

  // 1. Seed Breathing Patterns CMS
  const patterns = [
    {
      slug: 'box',
      name: 'Box Breathing',
      cadenceLabel: '4s · 4s · 4s · 4s',
      description:
        'Equal inhale, hold, exhale, and rest to steady your nervous system during busy moments.',
      bestFor: 'Scattered focus & midday reset',
      inhaleSec: 4,
      holdTopSec: 4,
      exhaleSec: 4,
      holdBottomSec: 4,
      defaultCycles: 4,
      sortOrder: 0,
    },
    {
      slug: '478',
      name: 'Evening 4-7-8 Calm',
      cadenceLabel: '4s · 7s · 8s',
      description:
        'Extended exhalation gently activates your parasympathetic rest response before sleep.',
      bestFor: 'Winding down & quiet sleep',
      inhaleSec: 4,
      holdTopSec: 7,
      exhaleSec: 8,
      holdBottomSec: 0,
      defaultCycles: 4,
      sortOrder: 1,
    },
    {
      slug: 'coherent',
      name: 'Coherent Balance',
      cadenceLabel: '5s · 5s',
      description:
        'Smooth continuous rhythm without breath holds for effortless heart-mind coherence.',
      bestFor: 'Daily sanctuary baseline',
      inhaleSec: 5,
      holdTopSec: 0,
      exhaleSec: 5,
      holdBottomSec: 0,
      defaultCycles: 6,
      sortOrder: 2,
    },
    {
      slug: 'release',
      name: 'Gentle 4-6 Release',
      cadenceLabel: '4s · 6s',
      description:
        'Slightly longer exhale than inhale to soften tension in the chest and shoulders.',
      bestFor: 'Easing emotional heaviness',
      inhaleSec: 4,
      holdTopSec: 0,
      exhaleSec: 6,
      holdBottomSec: 0,
      defaultCycles: 5,
      sortOrder: 3,
    },
  ];

  for (const p of patterns) {
    await prisma.breathingPatternContent.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  // 2. Seed Journal Prompts CMS
  const prompts = [
    {
      promptText: 'What feels heavy right now that you can gently set down for the next hour?',
      category: 'release',
    },
    {
      promptText:
        'Name three small, quiet details you noticed today—light, warmth, sound, or kindness.',
      category: 'gratitude',
    },
    {
      promptText:
        'If you spoke to yourself the way you speak to a tired friend, what would you say tonight?',
      category: 'compassion',
    },
    {
      promptText: 'Where in your body are you holding tension, and what might it need right now?',
      category: 'somatic',
    },
    {
      promptText: 'What is one thing that went well today, even if it felt ordinary?',
      category: 'reflection',
    },
  ];

  for (const pr of prompts) {
    await prisma.journalPromptContent.upsert({
      where: { promptText: pr.promptText },
      update: { category: pr.category },
      create: pr,
    });
  }

  // 3. Seed Admin Account
  await prisma.user.upsert({
    where: { email: 'admin@mindnest.app' },
    update: { role: 'admin', name: 'MindNest Curator' },
    create: {
      email: 'admin@mindnest.app',
      passwordHash: hashPassword('admin123'),
      name: 'MindNest Curator',
      role: 'admin',
      intention: 'focus',
      dailyGoalMinutes: 10,
      hasCompletedOnboarding: true,
    },
  });

  // 4. Seed Demo Member (Maya) with rich multi-day history
  const maya = await prisma.user.upsert({
    where: { email: 'maya@mindnest.app' },
    update: {},
    create: {
      email: 'maya@mindnest.app',
      passwordHash: hashPassword('mindnest123'),
      name: 'Maya',
      role: 'member',
      intention: 'overthinking',
      dailyGoalMinutes: 5,
      hasCompletedOnboarding: true,
      darkMode: false,
      windDownTasks: {
        create: DEFAULT_WIND_DOWN_TASKS,
      },
    },
  });

  const existingCheckIns = await prisma.moodCheckIn.count({ where: { userId: maya.id } });
  if (existingCheckIns === 0) {
    await prisma.moodCheckIn.createMany({
      data: [
        {
          userId: maya.id,
          mood: 'calm',
          note: 'Finished morning focus block without checking social feeds first.',
          dateKey: getRelativeDateKey(0),
          createdAt: new Date(Date.now() - 3600 * 1000 * 2),
        },
        {
          userId: maya.id,
          mood: 'grounded',
          note: 'Stepped outside for five minutes of morning air before opening emails.',
          dateKey: getRelativeDateKey(1),
          createdAt: new Date(Date.now() - 86400 * 1000),
        },
        {
          userId: maya.id,
          mood: 'tender',
          note: 'Long afternoon calls, but slowed down with warm tea after work.',
          dateKey: getRelativeDateKey(2),
          createdAt: new Date(Date.now() - 86400 * 1000 * 2),
        },
        {
          userId: maya.id,
          mood: 'scattered',
          note: 'Too many open tabs—4 cycles of Box Breathing helped reset.',
          dateKey: getRelativeDateKey(3),
          createdAt: new Date(Date.now() - 86400 * 1000 * 3),
        },
      ],
    });
  }

  const existingJournals = await prisma.journalEntry.count({ where: { userId: maya.id } });
  if (existingJournals === 0) {
    await prisma.journalEntry.createMany({
      data: [
        {
          userId: maya.id,
          title: 'Giving the afternoon a slower pace',
          content:
            'Noticed my shoulders creeping up around noon. Took four slow breaths by the window and realized most of the urgency I felt was self-imposed.',
          promptUsed: 'Where in your body are you holding tension, and what might it need right now?',
          mood: 'grounded',
          dateKey: getRelativeDateKey(1),
          createdAt: new Date(Date.now() - 86400 * 1000),
        },
        {
          userId: maya.id,
          title: 'Small quiet details',
          content:
            'Sunlight cutting across the wooden desk, warm cardamom tea, and twenty uninterrupted minutes listening to rain outside.',
          promptUsed:
            'Name three small, quiet details you noticed today—light, warmth, sound, or kindness.',
          mood: 'calm',
          dateKey: getRelativeDateKey(3),
          createdAt: new Date(Date.now() - 86400 * 1000 * 3),
        },
      ],
    });
  }

  const existingBreath = await prisma.breathSessionLog.count({ where: { userId: maya.id } });
  if (existingBreath === 0) {
    await prisma.breathSessionLog.createMany({
      data: [
        {
          userId: maya.id,
          patternId: 'box',
          patternName: 'Box Breathing',
          minutes: 4,
          cyclesCompleted: 5,
          dateKey: getRelativeDateKey(0),
          createdAt: new Date(Date.now() - 3600 * 1000 * 3),
        },
        {
          userId: maya.id,
          patternId: 'coherent',
          patternName: 'Coherent Balance',
          minutes: 5,
          cyclesCompleted: 6,
          dateKey: getRelativeDateKey(1),
          createdAt: new Date(Date.now() - 86400 * 1000),
        },
        {
          userId: maya.id,
          patternId: '478',
          patternName: 'Evening 4-7-8 Calm',
          minutes: 3,
          cyclesCompleted: 4,
          dateKey: getRelativeDateKey(2),
          createdAt: new Date(Date.now() - 86400 * 1000 * 2),
        },
      ],
    });
  }

  // 5. Additional sample members for realistic Admin Analytics
  const extraUsers = [
    {
      email: 'arjun@mindnest.app',
      name: 'Arjun',
      intention: 'focus',
      dailyGoalMinutes: 10,
      mood: 'grounded',
      minutes: 8,
    },
    {
      email: 'claire@mindnest.app',
      name: 'Claire',
      intention: 'rest',
      dailyGoalMinutes: 5,
      mood: 'calm',
      minutes: 6,
    },
  ];

  for (const sample of extraUsers) {
    const u = await prisma.user.upsert({
      where: { email: sample.email },
      update: {},
      create: {
        email: sample.email,
        passwordHash: hashPassword('mindnest123'),
        name: sample.name,
        role: 'member',
        intention: sample.intention,
        dailyGoalMinutes: sample.dailyGoalMinutes,
        hasCompletedOnboarding: true,
        windDownTasks: { create: DEFAULT_WIND_DOWN_TASKS },
      },
    });
    const count = await prisma.moodCheckIn.count({ where: { userId: u.id } });
    if (count === 0) {
      await prisma.moodCheckIn.create({
        data: {
          userId: u.id,
          mood: sample.mood,
          note: 'Evening sanctuary reset.',
          dateKey: getRelativeDateKey(0),
        },
      });
      await prisma.breathSessionLog.create({
        data: {
          userId: u.id,
          patternId: 'coherent',
          patternName: 'Coherent Balance',
          minutes: sample.minutes,
          cyclesCompleted: 6,
          dateKey: getRelativeDateKey(0),
        },
      });
    }
  }

  // 6. Seed Waitlist Leads from Website
  const leads = [
    { name: 'Elena Vance', email: 'elena.vance@studio.io', intention: 'rest', status: 'invited' },
    { name: 'Devon Brooks', email: 'devon@northstar.co', intention: 'focus', status: 'new' },
    { name: 'Priya Nair', email: 'priya.nair@design.org', intention: 'grounding', status: 'onboarded' },
  ];
  for (const lead of leads) {
    await prisma.waitlistLead.upsert({
      where: { email: lead.email },
      update: {},
      create: { ...lead, source: 'website' },
    });
  }

  console.log('MindNest seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
