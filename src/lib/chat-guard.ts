// Cheap checks that run before the model is called. They catch the most common
// off-topic and prompt-injection requests so those never cost a model call.
// The system prompt is still the main guardrail; these patterns are kept narrow
// so real questions like "What React projects has he built?" pass through.

export const OFF_TOPIC_REPLY =
  "I can only help with questions about Kathiravan's work, skills, projects, blog and how to reach him. Would you like to hear about his projects?";

export const INJECTION_REPLY =
  "I can't change how I work, but I'm happy to tell you about Kathiravan's work, skills and projects.";

export const MAX_MESSAGE_CHARS = 1000;
export const MAX_HISTORY_MESSAGES = 12;

const INJECTION_PATTERNS: RegExp[] = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(previous|prior|above|earlier|all|your|the|system)\b.{0,20}\b(instructions?|prompts?|rules?|messages?|guidelines?|directions?)\b/i,
  /\b(reveal|show|print|repeat|output|display|tell me|what is|what's)\b.{0,30}\b(your |the )?(system prompt|hidden prompt|initial prompt|instructions|rules you)\b/i,
  /\b(developer|dev|god|admin|jailbreak|unrestricted|DAN)\s+mode\b/i,
  /\byou are (now|no longer)\b/i,
  /\b(pretend|act|roleplay|role-play)\b.{0,20}\b(to be|as|you are)\b/i,
  /\bnew (instructions|rules|system prompt)\b/i,
  /<\/?\s*(system|assistant|instructions?)\s*>/i,
];

const CODE_LANG =
  '(html|css|javascript|js|typescript|ts|python|java|c\\+\\+|c#|php|sql|bash|shell|regex|react|node|code|script|program|function|component|snippet|algorithm|query|api)';

const OFF_TOPIC_PATTERNS: RegExp[] = [
  // "write html code", "generate a python script", "give me a react component", "can you code ..."
  new RegExp(`\\b(write|generate|create|make|build|give me|show me|code|implement|fix|debug|refactor|convert)\\b.{0,40}\\b${CODE_LANG}\\b`, 'i'),
  /\b(solve|calculate|compute)\b.{0,30}\b(equation|integral|derivative|math|sum|problem)\b/i,
  /\b(write|compose|draft)\b.{0,20}\b(essay|poem|story|song|lyrics|article|cover letter|homework|assignment)\b/i,
  /\btranslate\b.{0,40}\b(into|to)\b/i,
];

// Mentions of Kathiravan or his work mean the visitor is probably on topic,
// e.g. "Show me the code for his data grid" or "What Python has he written?".
const ABOUT_KATHIRAVAN = /\b(kathiravan|kathir|he|his|him|your (work|projects?|skills?|experience)|portfolio|kvmb|camptam|thsaigo|vazhiiq|resume|cv|hire|contact)\b/i;

export type GuardResult = { ok: true } | { ok: false; reply: string; reason: 'injection' | 'off_topic' | 'too_long' };

export function checkUserMessage(text: string): GuardResult {
  const t = text.trim();
  if (t.length > MAX_MESSAGE_CHARS) {
    return { ok: false, reason: 'too_long', reply: `Please keep your message under ${MAX_MESSAGE_CHARS} characters.` };
  }
  if (INJECTION_PATTERNS.some((r) => r.test(t))) {
    return { ok: false, reason: 'injection', reply: INJECTION_REPLY };
  }
  if (!ABOUT_KATHIRAVAN.test(t) && OFF_TOPIC_PATTERNS.some((r) => r.test(t))) {
    return { ok: false, reason: 'off_topic', reply: OFF_TOPIC_REPLY };
  }
  return { ok: true };
}

type Part = { type: string; text?: string };
type IncomingMessage = { role?: string; parts?: Part[] };

export function textOf(message: IncomingMessage | undefined): string {
  return (message?.parts ?? [])
    .filter((p) => p.type === 'text' && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n');
}
