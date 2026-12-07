import { GoogleGenAI } from '@google/genai';

interface ReflectionContext {
  userName: string;
  intention: string;
  recentMoods: { mood: string; note: string }[];
  recentJournals: { title: string; content: string }[];
  totalBreathMinutes: number;
}

function buildFallbackReflection(ctx: ReflectionContext): string {
  const latestMood = ctx.recentMoods[0]?.mood ?? 'quiet';
  const greetingName = ctx.userName ? `${ctx.userName}, ` : '';

  const moodGuidance: Record<string, string> = {
    calm: 'Notice how spacious things feel right now. Carrying one unhurried intention into the next few hours is plenty.',
    grounded: 'You have built a steady rhythm today. Protect a few quiet minutes tonight before stepping back into tomorrow.',
    tender: 'Be gentle with your pace today. A 4-6 exhale cycle or a warm cup of tea can soften whatever feels close to the surface.',
    scattered: 'When attention feels pulled thin, returning to four slow cycles of Box Breathing can gather your thoughts back to one steady anchor.',
    heavy: 'You do not have to carry everything at once. Setting down even one worry on paper tonight is meaningful progress.',
  };

  const base = moodGuidance[latestMood] ?? 'Take one slow exhale right now and let your shoulders drop.';
  const breathNote =
    ctx.totalBreathMinutes > 0
      ? ` You have already invested ${ctx.totalBreathMinutes} mindful minutes in your sanctuary recently.`
      : '';

  return `${greetingName}${base}${breathNote}`;
}

/**
 * Generates a gentle, non-clinical wellbeing reflection using Gemini when GEMINI_API_KEY
 * is configured, falling back gracefully to an offline reflective summary otherwise.
 */
export async function generateGentleReflection(ctx: ReflectionContext): Promise<{
  reflection: string;
  source: 'gemini' | 'local-engine';
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      reflection: buildFallbackReflection(ctx),
      source: 'local-engine',
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      'You are MindNest, a calm, grounded, non-clinical wellbeing companion.',
      'Write a warm 2-sentence personal reflection (max 55 words) for the user based on their recent sanctuary activity.',
      'Do not give medical advice, diagnoses, or toxic positivity. Speak gently and practically.',
      `User name: ${ctx.userName || 'Friend'}`,
      `Focus intention: ${ctx.intention}`,
      `Recent breath minutes: ${ctx.totalBreathMinutes}`,
      `Recent check-ins: ${JSON.stringify(ctx.recentMoods.slice(0, 3))}`,
      `Recent journal snippets: ${JSON.stringify(
        ctx.recentJournals.slice(0, 2).map((j) => ({ title: j.title, snippet: j.content.slice(0, 140) }))
      )}`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text?.trim();
    if (text) {
      return { reflection: text, source: 'gemini' };
    }
  } catch (err) {
    console.warn('Gemini insight fallback activated:', err instanceof Error ? err.message : err);
  }

  return {
    reflection: buildFallbackReflection(ctx),
    source: 'local-engine',
  };
}
