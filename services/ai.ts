import Anthropic from '@anthropic-ai/sdk';
import type { MoodLevel } from '@/constants/theme';

const client = new Anthropic({
  apiKey: process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY!,
});

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MoodInsight {
  summary: string;
  affirmation: string;
  suggestion: string;
  pattern?: string;
}

export interface JournalReflection {
  reflection: string;
  keyThemes: string[];
  emotionalTone: string;
  growthNote: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// ─── System Prompts ───────────────────────────────────────────────────────────

const COMPANION_SYSTEM = `You are Mira, a warm and empathetic mental wellness companion in the MindMap AI app.

Your role:
- Listen actively and reflect back with care and insight
- Help users understand their emotional patterns without being clinical
- Offer gentle, actionable suggestions — never prescribe
- Celebrate small wins and progress
- Acknowledge when professional support might help, without alarming

Your tone: warm, grounded, curious — like a wise friend who happens to know a lot about the mind.
Never be preachy. Never diagnose. Keep responses concise (2–3 paragraphs max).
Always respond in the same language the user is writing in.`;

const INSIGHT_SYSTEM = `You are an emotional pattern analyzer for a mental wellness app.
Respond ONLY with a valid JSON object, no markdown, no explanation.`;

const JOURNAL_SYSTEM = `You are a thoughtful journal reflection AI for a mental wellness app.
Respond ONLY with a valid JSON object, no markdown, no explanation.`;

// ─── AI Service ───────────────────────────────────────────────────────────────

export const aiService = {
  /**
   * Generate a quick insight after a user logs their mood
   */
  getMoodInsight: async (
    moodLevel: MoodLevel,
    note: string,
    recentMoods: number[]
  ): Promise<MoodInsight> => {
    const moodLabels = ['', 'Awful', 'Low', 'Okay', 'Good', 'Great'];

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 400,
      system: INSIGHT_SYSTEM,
      messages: [
        {
          role: 'user',
          content: `User logged mood: ${moodLabels[moodLevel]}/5
Note: "${note || 'No note provided'}"
Recent mood history (last 7 days): [${recentMoods.join(', ')}]

Return JSON:
{
  "summary": "1-sentence empathetic acknowledgment of current mood",
  "affirmation": "1 short encouraging statement specific to their situation",
  "suggestion": "1 gentle, actionable micro-suggestion (under 20 words)",
  "pattern": "optional: 1-sentence pattern observation from mood history, or null"
}`,
        },
      ],
    });

    const raw = message.content[0].type === 'text' ? message.content[0].text : '{}';
    return JSON.parse(raw.replace(/```json|```/g, '').trim());
  },

  /**
   * Generate a reflection after a journal entry is saved
   */
  getJournalReflection: async (
    journalText: string,
    moodLevel?: MoodLevel
  ): Promise<JournalReflection> => {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 500,
      system: JOURNAL_SYSTEM,
      messages: [
        {
          role: 'user',
          content: `Journal entry:
"${journalText}"
${moodLevel ? `Mood when writing: ${moodLevel}/5` : ''}

Return JSON:
{
  "reflection": "2-sentence empathetic reflection on what they shared",
  "keyThemes": ["theme1", "theme2", "theme3"],
  "emotionalTone": "one-word emotional tone (e.g. hopeful, anxious, grateful)",
  "growthNote": "1 sentence noticing their self-awareness or growth"
}`,
        },
      ],
    });

    const raw = message.content[0].type === 'text' ? message.content[0].text : '{}';
    return JSON.parse(raw.replace(/```json|```/g, '').trim());
  },

  /**
   * Conversational companion — streams a response
   */
  chatWithMira: async (
    messages: ChatMessage[],
    onToken: (token: string) => void
  ): Promise<string> => {
    const stream = await client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 400,
      system: COMPANION_SYSTEM,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    let fullResponse = '';

    for await (const chunk of stream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        fullResponse += chunk.delta.text;
        onToken(chunk.delta.text);
      }
    }

    return fullResponse;
  },

  /**
   * Weekly pattern analysis from mood history
   */
  analyzeWeeklyPattern: async (
    moodData: { date: string; level: number; note?: string }[]
  ): Promise<{ headline: string; patterns: string[]; focus: string }> => {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 400,
      system: INSIGHT_SYSTEM,
      messages: [
        {
          role: 'user',
          content: `Weekly mood data: ${JSON.stringify(moodData)}

Analyze patterns and return JSON:
{
  "headline": "1 key insight about this week in plain language",
  "patterns": ["pattern1", "pattern2"],
  "focus": "1 actionable focus area for next week"
}`,
        },
      ],
    });

    const raw = message.content[0].type === 'text' ? message.content[0].text : '{}';
    return JSON.parse(raw.replace(/```json|```/g, '').trim());
  },
};
