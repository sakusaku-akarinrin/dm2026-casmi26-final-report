import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Stage {
  id: string;
  label: string;
  note?: string;
  detail?: string;
}

export function PipelineMap({ stages = [] }: { stages?: Stage[] }) {
  const [active, setActive] = useState(0);
  const { ref, inView } = useInView<HTMLDivElement>();
  const safe = stages.length ? stages : [{ id: 'empty', label: 'No stages', detail: 'No stages were provided.' }];
  const cur = safe[Math.min(active, safe.length - 1)];

  return (
    <div className="viz pipeline-map" ref={ref}>
      <div className="pm-flow">
        {safe.map((s, i) => (
          <div key={s.id ?? i} className="pm-stage-wrap">
            <button
              type="button"
              className={`pm-stage ${i === active ? 'active' : ''} ${inView ? 'in' : ''}`}
              onClick={() => setActive(i)}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <span className="pm-index">{String(i + 1).padStart(2, '0')}</span>
              <span className="pm-label">{s.label}</span>
              {s.note && <span className="pm-note">{s.note}</span>}
            </button>
            {i < safe.length - 1 && (
              <span className={`pm-arrow ${inView ? 'in' : ''}`} style={{ transitionDelay: `${200 + i * 90}ms` }}>
                <span />
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="pm-detail">
        <div className="viz-micro">stage {String(Math.min(active, safe.length - 1) + 1)} of {safe.length}</div>
        <div className="pm-detail-title">{cur.label}</div>
        <p>{cur.detail ?? cur.note ?? 'Click another stage to see what happens there.'}</p>
      </div>
      <div className="viz-micro muted">Click any stage to inspect it. The animated line shows the direction of data flow.</div>
    </div>
  );
}
