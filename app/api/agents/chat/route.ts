import { NextRequest, NextResponse } from 'next/server';
import { runChatAgent } from '@/lib/agents/research-agents';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const companyName = typeof body.companyName === 'string' ? body.companyName.trim() : '';
    const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
    const conversationHistory = Array.isArray(body.conversationHistory) ? body.conversationHistory : [];

    if (!companyName || !userMessage) {
      return NextResponse.json({ error: 'companyName and message are required' }, { status: 400 });
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of runChatAgent(companyName, userMessage, conversationHistory)) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (error) {
          console.error('Chat stream error:', error);
          controller.enqueue(encoder.encode('Sorry, I encountered an error while processing your request.'));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('/api/agents/chat error:', error);
    return NextResponse.json({ error: 'Chat failed' }, { status: 500 });
  }
}