import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Milestone {
  label: string;
  score: string;
  detail?: string;
}

export function ProgressArc({ milestones = [] }: { milestones?: Milestone[] }) {
  const [active, setActive] = useState(milestones.length - 1);
  const { ref, inView } = useInView<HTMLDivElement>();
  const safe = milestones.length ? milestones : [];
  const cur = safe[Math.min(active, safe.length - 1)];

  return (
    <div className="viz progress-arc" ref={ref}>
      <div className="pa-track-wrap">
        <div className={`pa-line ${inView ? 'in' : ''}`} />
        <div className="pa-track">
          {safe.map((m, i) => (
            <button
              key={m.label}
              type="button"
              className={`pa-node ${i === active ? 'active' : ''} ${inView ? 'in' : ''}`}
              style={{ transitionDelay: `${i * 130}ms` }}
              onClick={() => setActive(i)}
            >
              <span className="pa-score">{m.score}</span>
              <span className="pa-dot" />
              <span className="pa-label">{m.label}</span>
            </button>
          ))}
        </div>
      </div>
      {cur && (
        <div className="pa-detail">
          <div className="viz-micro">{cur.label}</div>
          <p>{cur.detail}</p>
        </div>
      )}
      <div className="viz-micro muted">
        Click a milestone. Scores are MRR@25 on the public leaderboard unless marked "dev".
      </div>
    </div>
  );
}
