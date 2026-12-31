import type { ReactNode } from 'react';

// Renders a fenced ```diagram block from MDX as a themed, responsive flow diagram
// (plain HTML/CSS, no client JS or charting library).
//
// Syntax
//   - one line = one row; rows are connected top to bottom by an arrow
//   - boxes are written [Title | detail text]; the "| detail" part is optional
//   - "||" splits a row into columns (columns stack on phones)
//   - "> [box]" inside a column puts another box below the previous one
//   - a first line of "flow" makes a single horizontal chain: [a] > [b] > [c]
//     (wraps on small screens)

interface Box {
  title: string;
  detail?: string;
}

const parseBox = (raw: string): Box => {
  const inner = raw.trim().replace(/^\[/, '').replace(/\]$/, '');
  const i = inner.indexOf('|');
  return i === -1
    ? { title: inner.trim() }
    : { title: inner.slice(0, i).trim(), detail: inner.slice(i + 1).trim() };
};

const parseColumn = (col: string): Box[] => (col.match(/\[[^\]]*\]/g) ?? []).map(parseBox);

function BoxCard({ box }: { box: Box }) {
  return (
    <div className="w-full rounded-xl border border-accent-200 bg-white/80 px-4 py-3 text-center shadow-sm dark:border-white/15 dark:bg-white/[0.06]">
      <p className="m-0 font-mono text-sm font-semibold leading-snug text-gray-900 dark:text-white" style={{ margin: 0, fontSize: '0.875rem' }}>
        {box.title}
      </p>
      {box.detail && (
        <p className="text-gray-700 dark:text-gray-300" style={{ margin: '0.25rem 0 0', fontSize: '0.8125rem', lineHeight: 1.45 }}>
          {box.detail}
        </p>
      )}
    </div>
  );
}

function ArrowDown() {
  return (
    <div className="flex justify-center py-1 text-accent-600 dark:text-accent-300" aria-hidden="true">
      <svg width="16" height="24" viewBox="0 0 16 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 2v18M2 14l6 7 6-7" />
      </svg>
    </div>
  );
}

export function Diagram({ source }: { source: string }) {
  const lines = source.split('\n').map((l) => l.trim()).filter(Boolean);

  if (lines[0] === 'flow') {
    const boxes = parseColumn(lines.slice(1).join(' '));
    return (
      <figure className="my-6" aria-label="Flow diagram">
        <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {boxes.map((b, i) => (
            <li key={b.title} className="flex items-center gap-2">
              <div className="rounded-xl border border-accent-200 bg-white/80 px-3 py-2 text-center font-mono text-sm font-semibold text-gray-900 shadow-sm dark:border-white/15 dark:bg-white/[0.06] dark:text-white">
                {b.title}
              </div>
              {i < boxes.length - 1 && (
                <span className="text-lg text-accent-600 dark:text-accent-300" aria-hidden="true">
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </figure>
    );
  }

  const rows = lines.map((l) => l.split('||').map(parseColumn));
  const cols = (n: number): string =>
    n >= 3 ? 'md:grid-cols-3' : n === 2 ? 'md:grid-cols-2' : '';

  return (
    <figure className="my-6" aria-label="Architecture diagram">
      {rows.map((columns, r) => (
        <div key={columns.map((c) => c.map((b) => b.title).join('>')).join('|')}>
          {r > 0 && <ArrowDown />}
          <div className={`grid grid-cols-1 gap-3 ${cols(columns.length)}`}>
            {columns.map((chain) => (
              <div key={chain.map((b) => b.title).join('>')} className="flex flex-col items-center">
                {chain.map((b, i): ReactNode => (
                  <div key={b.title} className="flex w-full flex-col items-center">
                    {i > 0 && <ArrowDown />}
                    <BoxCard box={b} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </figure>
  );
}
