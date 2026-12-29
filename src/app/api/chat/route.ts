import { createGroq } from '@ai-sdk/groq';
import {
  APICallError,
  RetryError,
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
} from 'ai';
import type { UIMessage } from 'ai';
import { CAPPYBOT_SYSTEM_PROMPT } from '@/lib/cappybot-context';
import { cappybotTools } from '@/lib/cappybot-tools';
import { MAX_HISTORY_MESSAGES, checkUserMessage, textOf } from '@/lib/chat-guard';
import { getClientIdentifier, rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const clientId = getClientIdentifier(request);
    const rateLimitResult = rateLimit(clientId, { maxRequests: 10, windowMs: 60000 });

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

    const body = await request.json() as { messages?: Omit<UIMessage, 'id'>[] };
    // Only visitor and assistant turns are accepted; a forged "system" message is dropped.
    const messages = (Array.isArray(body.messages) ? body.messages : [])
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && Array.isArray(m.parts))
      .slice(-MAX_HISTORY_MESSAGES);

    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser) {
      return Response.json({ error: 'No message to answer.' }, { status: 400 });
    }

    // Off-topic requests and prompt-injection attempts get a fixed reply without a model call.
    const guard = checkUserMessage(textOf(lastUser));
    if (!guard.ok) {
      return cannedReply(guard.reply);
    }

    const groq = createGroq({ apiKey });

    const result = streamText({
      // Groq shut down the Llama 3.x models in Aug 2026; gpt-oss-120b is their replacement.
      model: groq(process.env.GROQ_MODEL || 'openai/gpt-oss-120b'),
      system: CAPPYBOT_SYSTEM_PROMPT,
      // Only the recent turns are sent, which keeps each request small and cheap.
      messages: convertToModelMessages(messages),
      tools: cappybotTools,
      // Lets the model reply in words after the contact-email tool has run.
      stopWhen: stepCountIs(3),
      // Reasoning tokens count toward this cap, so it is higher than the visible reply.
      maxOutputTokens: 1200,
      temperature: 0.6,
      maxRetries: 1,
      // gpt-oss is a reasoning model; keep its thinking short so replies stay quick.
      providerOptions: { groq: { reasoningEffort: 'low' } },
    });

    const response = result.toUIMessageStreamResponse({
      // Keep the model's internal reasoning on the server; visitors only get the answer.
      sendReasoning: false,
      onError: (error) => {
        // Always log the real cause, so it shows up in the Vercel runtime logs.
        console.error('Chat stream error:', error);
        return describeChatError(error);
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
    console.error('Chat API Error:', error);
    return Response.json(
      { error: 'An error occurred while processing your request. Please try again.' },
      { status: 500 }
    );
  }
}

// Turns a provider error into a short message that is safe to show visitors,
// with the status code so the owner can tell what went wrong.
function describeChatError(error: unknown): string {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  const status = APICallError.isInstance(cause) ? cause.statusCode : undefined;
  if (status === 401 || status === 403) {
    return `The chat assistant is misconfigured (its API key was rejected). Please try again later. [${status}]`;
  }
  if (status === 429) {
    return 'The chat assistant is busy right now. Please try again in a minute. [429]';
  }
  if (status === 404) {
    return 'The chat assistant is misconfigured (model not found). Please try again later. [404]';
  }
  return `Sorry, I could not answer just now. Please try again in a moment.${status ? ` [${status}]` : ''}`;
}

// Streams a fixed assistant message in the same format the model would use.
function cannedReply(text: string): Response {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const id = 'guard';
      writer.write({ type: 'text-start', id });
      writer.write({ type: 'text-delta', id, delta: text });
      writer.write({ type: 'text-end', id });
    },
  });
  return createUIMessageStreamResponse({ stream });
}
