import { createGroq } from '@ai-sdk/groq';
import { convertToModelMessages, stepCountIs, streamText } from 'ai';
import type { UIMessage } from 'ai';
import { CAPPYBOT_SYSTEM_PROMPT } from '@/lib/cappybot-context';
import { cappybotTools } from '@/lib/cappybot-tools';
import { getClientIdentifier, rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const clientId = getClientIdentifier(request);
    const rateLimitResult = rateLimit(clientId, { maxRequests: 20, windowMs: 60000 });

    if (!rateLimitResult.success) {
      return Response.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': rateLimitResult.limit.toString(),
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': new Date(rateLimitResult.reset).toISOString(),
            'Retry-After': Math.ceil((rateLimitResult.reset - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    // The Groq key is read on the server only. Never give it a NEXT_PUBLIC_ prefix,
    // or it would be copied into the JavaScript every visitor downloads.
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: 'The chat assistant is not configured yet. Please try again later.' },
        { status: 503 }
      );
    }

    const { messages } = await request.json() as { messages: Omit<UIMessage, 'id'>[] };

    const groq = createGroq({ apiKey });

    const result = streamText({
      model: groq(process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'),
      system: CAPPYBOT_SYSTEM_PROMPT,
      // Only the recent turns are sent, which keeps each request small and cheap.
      messages: convertToModelMessages(messages.slice(-20)),
      tools: cappybotTools,
      // Lets the model reply in words after the contact-email tool has run.
      stopWhen: stepCountIs(3),
      maxOutputTokens: 1024,
      temperature: 0.6,
      maxRetries: 1,
    });

    const response = result.toUIMessageStreamResponse({
      onError: (error) => {
        if (process.env.NODE_ENV === 'development') console.error('Chat stream error:', error);
        return 'Sorry, I could not answer just now. Please try again in a moment.';
      },
    });
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString());
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
    response.headers.set('X-RateLimit-Reset', new Date(rateLimitResult.reset).toISOString());
    return response;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') console.error('Chat API Error:', error);
    return Response.json(
      { error: 'An error occurred while processing your request. Please try again.' },
      { status: 500 }
    );
  }
}
