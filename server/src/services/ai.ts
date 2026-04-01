import { Response } from 'express';

export const streamStubbedCompletion = async (res: Response, prompt: string): Promise<void> => {
  const chunks = [`Analyzing prompt...`, `\n\nSuggestion for:\n${prompt.slice(0, 120)}`, '\n\n- Refactor into smaller functions\n- Add types\n- Add tests'];

  for (const chunk of chunks) {
    res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  res.write('data: [DONE]\n\n');
  res.end();
};
