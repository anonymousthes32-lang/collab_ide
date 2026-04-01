import { env } from '../config/env.js';

interface GeminiSseChunk {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
    finishReason?: string;
  }>;
}

const MAX_STREAM_CHARS = 20_000;

export const streamGeminiCompletion = async (prompt: string, projectId: string, userId: string, onChunk: (text: string) => void): Promise<void> => {
  if (!env.googleAiKey) {
    throw new Error('GOOGLE_AI_KEY is not configured on server');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.googleAiModel)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(env.googleAiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Project:${projectId}\nUser:${userId}\n\n${prompt}`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 1024
          }
        }),
        signal: controller.signal
      }
    );

    if (!response.ok || !response.body) {
      const body = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${body.slice(0, 300)}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = '';
    let emitted = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';

      for (const event of events) {
        const dataLine = event
          .split('\n')
          .find((line) => line.startsWith('data: '));

        if (!dataLine) continue;

        const raw = dataLine.replace('data: ', '').trim();
        if (!raw || raw === '[DONE]') continue;

        let payload: GeminiSseChunk;
        try {
          payload = JSON.parse(raw) as GeminiSseChunk;
        } catch {
          continue;
        }

        const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
        if (!text) continue;

        const remaining = MAX_STREAM_CHARS - emitted;
        if (remaining <= 0) return;

        const clipped = text.slice(0, remaining);
        emitted += clipped.length;
        onChunk(clipped);
      }
    }
  } finally {
    clearTimeout(timeout);
  }
};
