'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Send, Sparkles } from 'lucide-react';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};

export default function AiCopilotPage() {
  const [companyName, setCompanyName] = useState('Nautilus Analytics');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem('blueocean:focusCompany');
    if (saved && saved.trim()) setCompanyName(saved.trim());
  }, []);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  const append = (role: 'user' | 'assistant', content: string) => {
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role, content, timestamp: Date.now() },
    ]);
  };

  const sendMessage = async () => {
    const message = input.trim();
    if (!message || loading || streaming) return;
    setInput('');
    append('user', message);
    setLoading(true);
    setStreaming(true);

    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch('/api/agents/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          message,
          conversationHistory: history,
        }),
      });
      if (!res.ok) throw new Error('Chat request failed');
      const reader = res.body?.getReader();
      if (!reader) throw new Error('Missing stream');
      const decoder = new TextDecoder();
      let full = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === 'assistant') {
            next[next.length - 1] = { ...last, content: full };
          } else {
            next.push({ id: crypto.randomUUID(), role: 'assistant', content: full, timestamp: Date.now() });
          }
          return next;
        });
      }
    } catch (err) {
      append('assistant', 'Sorry, I encountered an error while processing your request. Please try again later.');
    } finally {
      setLoading(false);
      setStreaming(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-120px)] w-full max-w-5xl flex-col px-4 py-6">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Strategic Copilot</h1>
          <p className="text-sm text-gray-600">
            Company-wide chat: competitors, funding, trends, and GTM strategy for <span className="font-medium">{companyName}</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Target company"
            className="w-48"
          />
          <Badge variant="outline" className="gap-1">
            <Sparkles className="h-3.5 w-3.5" /> Multi-agent
          </Badge>
        </div>
      </div>

      <Card className="flex flex-1 flex-col overflow-hidden">
        <CardContent className="flex flex-1 flex-col p-0">
          <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <div className="rounded-md border border-dashed p-6 text-center text-sm text-gray-600">
                Ask anything about <span className="font-medium">{companyName}</span> — competitors, funding, positioning, or GTM execution.
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gray-900 text-white'
                      : 'border bg-white text-gray-900'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p className="mt-1 text-[10px] opacity-60">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {(loading || streaming) && (
              <div className="flex justify-start">
                <div className="rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking…
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="mt-3 flex items-center gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder={`Ask about ${companyName}…`}
        />
        <Button onClick={sendMessage} disabled={loading || streaming || !input.trim()}>
          <Send className="h-4 w-4" />
          <span className="ml-1.5 hidden sm:inline">Send</span>
        </Button>
      </div>
    </div>
  );
}