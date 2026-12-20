import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Part {
  roman: string;
  title: string;
  job: string;
  key?: string;
}

export function OutlineMap({ parts = [] }: { parts?: Part[] }) {
  const [active, setActive] = useState(0);
  const { ref, inView } = useInView<HTMLDivElement>();
  const safe = parts;
  const cur = safe[Math.min(active, safe.length - 1)];

  return (
    <div className="viz outline-map" ref={ref}>
      <div className="om-layout">
        <div className="om-list">
          {safe.map((p, i) => (
            <button
              key={p.roman}
              type="button"
              className={`om-item ${i === active ? 'active' : ''} ${inView ? 'in' : ''}`}
              style={{ transitionDelay: `${i * 60}ms` }}
              onClick={() => setActive(i)}
            >
              <span className="om-roman">{p.roman}</span>
              <span className="om-title">{p.title}</span>
            </button>
          ))}
        </div>
        <div className="om-detail">
          {cur && (
            <>
              <div className="viz-micro">report part {cur.roman}</div>
              <div className="om-detail-title">{cur.title}</div>
              <p>{cur.job}</p>
              {cur.key && <div className="om-key">{cur.key}</div>}
            </>
          )}
          <div className="om-hint">Click any part. The deck follows this outline in order.</div>
        </div>
      </div>
    </div>
  );
}
