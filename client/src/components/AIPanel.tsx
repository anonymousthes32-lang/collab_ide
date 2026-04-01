import { marked } from 'marked';
import { useState } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const AIPanel = ({ projectId, fileContext }: { projectId: string; fileContext?: string }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setMessages((prev) => [...prev, { role: 'user', content: prompt }, { role: 'assistant', content: '' }]);

    const controller = new AbortController();

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'}/api/ai/complete`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: `${prompt}\n\n${fileContext ?? ''}`.slice(0, 20_000), projectId }),
        signal: controller.signal
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No stream returned');

      let done = false;
      while (!done) {
        const chunk = await reader.read();
        done = chunk.done;
        const text = decoder.decode(chunk.value ?? new Uint8Array(), { stream: !done });
        const lines = text.split('\n').filter((line) => line.startsWith('data: '));

        lines.forEach((line) => {
          const payload = line.replace('data: ', '').trim();
          if (payload === '[DONE]') return;
          try {
            const data = JSON.parse(payload) as { chunk?: string };
            if (!data.chunk) return;
            setMessages((prev) => {
              const next = [...prev];
              const last = next[next.length - 1];
              if (last?.role === 'assistant') {
                last.content += data.chunk;
              }
              return next;
            });
          } catch {
            // ignore partial decode
          }
        });
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'AI request failed.' }]);
    } finally {
      setLoading(false);
      setPrompt('');
    }

    return () => controller.abort();
  };

  return (
    <section>
      <h4>AI Assistant</h4>
      <div style={{ maxHeight: 260, overflow: 'auto' }}>
        {messages.map((message, idx) => (
          <div key={idx}>
            <strong>{message.role}:</strong>
            <div dangerouslySetInnerHTML={{ __html: marked.parse(message.content) as string }} />
          </div>
        ))}
      </div>
      <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} disabled={loading} />
      <button onClick={run} disabled={loading}>{loading ? 'Streaming...' : 'Send'}</button>
    </section>
  );
};
