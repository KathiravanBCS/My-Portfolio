// Splits a project's MDX body into "## " sections so the details page can render
// card layouts (pain points, challenges) while everything else stays plain MDX.

export interface CaseCard {
  heading: string; // full heading text, used for the anchor id (matches the TOC)
  title: string; // heading without the "Pain Point N:" / "Challenge N:" prefix
  body: string; // markdown without the chip line
  chip?: { label: string; text: string };
  problem?: string;
  solution?: string;
}

export interface CaseSection {
  heading: string;
  body: string; // markdown after the "## " line
  kind: 'pain' | 'challenge' | 'prose';
  cards: CaseCard[];
}

const CHIP = /^\*\*(Impact|Needs|Friction|Cost|Status)\s*:?\*\*\s*:?\s*(.+)$/im;

export function splitSections(content: string): CaseSection[] {
  const parts = content.split(/^##\s+(?!#)/m);
  const out: CaseSection[] = [];
  for (const part of parts.slice(1)) {
    const nl = part.indexOf('\n');
    const heading = (nl === -1 ? part : part.slice(0, nl)).replace(/[*_`]/g, '').trim();
    const body = nl === -1 ? '' : part.slice(nl + 1);
    const blocks = body.split(/^###\s+/m).slice(1);
    const pain = blocks.length > 0 && blocks.every((b) => /^Pain Point\s*\d+/i.test(b));
    const challenge = blocks.length > 0 && blocks.every((b) => /^Challenge\s*\d+/i.test(b));
    if (!pain && !challenge) {
      out.push({ heading, body, kind: 'prose', cards: [] });
      continue;
    }
    const cards: CaseCard[] = blocks.map((b) => {
      const i = b.indexOf('\n');
      const h = (i === -1 ? b : b.slice(0, i)).replace(/[*_`]/g, '').trim();
      let text = i === -1 ? '' : b.slice(i + 1).trim();
      const title = h.replace(/^(Pain Point|Challenge)\s*\d+\s*:\s*/i, '');
      const card: CaseCard = { heading: h, title, body: '' };
      const m = text.match(CHIP);
      if (m) {
        card.chip = { label: m[1], text: m[2].trim() };
        text = text.replace(CHIP, '').trim();
      }
      if (challenge) {
        const prob = text.match(/\*\*Problem\*\*\s*:\s*([\s\S]*?)(?=\n\s*\n\*\*Solution|$)/i);
        const sol = text.match(/\*\*Solution\*\*\s*:\s*([\s\S]*)$/i);
        card.problem = prob?.[1].trim();
        card.solution = sol?.[1].trim();
      }
      card.body = text;
      return card;
    });
    out.push({ heading, body, kind: pain ? 'pain' : 'challenge', cards });
  }
  return out;
}

// "### " groups inside a section body (e.g. each feature area or tech-stack group).
export function splitGroups(body: string): { title: string; body: string }[] {
  return body
    .split(/^###\s+/m)
    .slice(1)
    .map((b) => {
      const i = b.indexOf('\n');
      return {
        title: (i === -1 ? b : b.slice(0, i)).replace(/[*_`]/g, '').trim(),
        body: i === -1 ? '' : b.slice(i + 1).trim(),
      };
    });
}

// "Label → Value" rows from a tech-stack code block; falls back to the plain lines.
export function parseStackRows(body: string): { label?: string; value: string }[] {
  const code = body.match(/```[^\n]*\n([\s\S]*?)```/);
  const lines = (code ? code[1] : body).split('\n').map((l) => l.trim()).filter(Boolean);
  return lines.map((l) => {
    const m = l.match(/^(.+?)\s*→\s*(.+)$/);
    return m ? { label: m[1].trim(), value: m[2].trim() } : { value: l.replace(/^[-*]\s*/, '') };
  });
}

export const stripVideo = (body: string): string => body.replace(/<Video[\s\S]*?\/>/g, '').trim();
