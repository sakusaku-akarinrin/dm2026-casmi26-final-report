import { useMemo, useState } from 'react';

interface Term {
  term: string;
  def: string;
  tag?: string;
}

export function Glossary({ terms }: { terms: Term[] }) {
  const [q, setQ] = useState('');
  const [tag, setTag] = useState<string>('all');

  const tags = useMemo(() => {
    const s = new Set<string>();
    terms.forEach((t) => t.tag && s.add(t.tag));
    return ['all', ...Array.from(s)];
  }, [terms]);

  const filtered = terms.filter((t) => {
    const hitTag = tag === 'all' || t.tag === tag;
    const hay = `${t.term} ${t.def}`.toLowerCase();
    return hitTag && hay.includes(q.trim().toLowerCase());
  });

  return (
    <div className="glossary">
      <div className="glossary-bar">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          placeholder="Filter terms…"
          aria-label="Filter glossary terms"
        />
        <div className="glossary-tags">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              className={t === tag ? 'active' : ''}
              onClick={() => setTag(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <span className="glossary-count">{filtered.length} of {terms.length}</span>
      </div>
      <div className="glossary-grid">
        {filtered.map((t) => (
          <div key={t.term} className="glossary-card">
            <div className="glossary-term">{t.term}</div>
            <div className="glossary-def">{t.def}</div>
          </div>
        ))}
        {filtered.length === 0 && <div className="glossary-empty">No term matches that filter.</div>}
      </div>
    </div>
  );
}
