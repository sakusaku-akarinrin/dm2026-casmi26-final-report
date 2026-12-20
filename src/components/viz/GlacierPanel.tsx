import { useMemo, useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Props {
  threshold?: number;
  margin?: number;
  candidates?: number;
  molecules?: number;
  seconds?: number;
}

const CANDIDATES = [
  { id: 'A', score: 0.18, before: 3 },
  { id: 'B', score: 0.42, before: 5 },
  { id: 'C', score: 0.31, before: 4 },
  { id: 'D', score: 0.55, before: 2 },
  { id: 'E', score: 0.67, before: 1 },
];

export function GlacierPanel({
  threshold = 0.2,
  margin = 0.1,
  candidates = 11996,
  molecules = 366,
  seconds = 307,
}: Props) {
  const [on, setOn] = useState(false);
  const { ref, inView } = useInView<HTMLDivElement>();

  const sorted = useMemo(() => {
    if (!on) return [...CANDIDATES].sort((a, b) => a.before - b.before);
    const arr = [...CANDIDATES].sort((a, b) => b.score - a.score);
    const leader = arr.find((c) => c.score > threshold) ?? arr[0];
    const rest = arr.filter((c) => c.id !== leader.id);
    return [leader, ...rest];
  }, [on, threshold]);

  return (
    <div className="viz glacier-panel" ref={ref}>
      <div className="gl-toggle">
        <button type="button" className={!on ? 'active' : ''} onClick={() => setOn(false)}>
          Before GLACIER
        </button>
        <button type="button" className={on ? 'active' : ''} onClick={() => setOn(true)}>
          After GLACIER
        </button>
      </div>

      <div className="gl-rule">
        Candidate takes the lead only if score &gt; {threshold.toFixed(2)} and it beats the current
        leader by {margin.toFixed(2)}.
      </div>

      <div className="gl-list">
        {CANDIDATES.map((c) => {
          const idx = sorted.findIndex((s) => s.id === c.id);
          const isLeader = on && idx === 0;
          return (
            <div
              key={c.id}
              className={`gl-row ${isLeader ? 'leader' : ''}`}
              style={{
                transform: inView ? `translateY(${idx * 54}px)` : 'translateY(0px)',
              }}
            >
              <span className="gl-id">Isomer {c.id}</span>
              <span className="gl-score-bar">
                <span style={{ width: on ? `${c.score * 100}%` : '18%' }} />
              </span>
              <span className="gl-score">{on ? c.score.toFixed(2) : 'same formula'}</span>
            </div>
          );
        })}
      </div>

      <div className="gl-stats">
        <div><b>{candidates.toLocaleString('en-US')}</b><span>candidates scored</span></div>
        <div><b>{molecules}</b><span>molecules</span></div>
        <div><b>{seconds} s</b><span>runtime</span></div>
      </div>
      <div className="viz-micro muted">
        Schematic ordering. GLACIER needs an [M+H]+ spectrum; only same-formula candidates are
        reordered.
      </div>
    </div>
  );
}
