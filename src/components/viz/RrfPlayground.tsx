import { useMemo, useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Props {
  k?: number;
  wMain?: number;
  wSecond?: number;
  main?: string[];
  second?: string[];
}

export function RrfPlayground({
  k: k0 = 3,
  wMain = 1,
  wSecond = 0.6,
  main = ['A', 'B', 'C', 'D', 'E'],
  second = ['D', 'F', 'B', 'G', 'A'],
}: Props) {
  const [k, setK] = useState(k0);
  const [w, setW] = useState(wSecond);
  const { ref, inView } = useInView<HTMLDivElement>();

  const merged = useMemo(() => {
    const ids = Array.from(new Set([...main, ...second]));
    return ids
      .map((id) => {
        const rm = main.indexOf(id);
        const rs = second.indexOf(id);
        const score =
          (rm >= 0 ? wMain / (k + rm + 1) : 0) + (rs >= 0 ? w / (k + rs + 1) : 0);
        return { id, rm, rs, score };
      })
      .sort((a, b) => b.score - a.score);
  }, [k, w, main, second]);

  const maxScore = Math.max(...merged.map((m) => m.score), 0.001);

  return (
    <div className="viz rrf-playground" ref={ref} onKeyDown={(e) => e.stopPropagation()}>
      <div className="rrf-formula">
        RRF(c) = 1/(k + rank<sub>main</sub>) + {w.toFixed(2)}/(k + rank<sub>ours</sub>)
      </div>
      <div className="rrf-inputs">
        <div className="rrf-list">
          <div className="viz-micro">Main list (weight 1.00)</div>
          {main.map((id, i) => (
            <div key={id} className="rrf-item">
              <span className="rrf-rank">{i + 1}</span>
              Candidate {id}
            </div>
          ))}
        </div>
        <div className="rrf-list">
          <div className="viz-micro">Our engine list (weight {w.toFixed(2)})</div>
          {second.map((id, i) => (
            <div key={id} className="rrf-item">
              <span className="rrf-rank">{i + 1}</span>
              Candidate {id}
            </div>
          ))}
        </div>
        <div className="rrf-list merged">
          <div className="viz-micro">Merged order</div>
          {merged.map((m, i) => (
            <div key={m.id} className="rrf-item merged-item">
              <span className="rrf-rank">{i + 1}</span>
              <span className="rrf-id">Candidate {m.id}</span>
              <span className="rrf-bar">
                <span style={{ width: inView ? `${(m.score / maxScore) * 100}%` : '0%' }} />
              </span>
              <span className="rrf-score">{m.score.toFixed(3)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rrf-sliders">
        <label>
          <span>k = {k}</span>
          <input
            type="range"
            min={1}
            max={20}
            step={1}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
          />
        </label>
        <label>
          <span>our list weight = {w.toFixed(2)}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={w}
            onChange={(e) => setW(Number(e.target.value))}
          />
        </label>
        <button type="button" onClick={() => { setK(k0); setW(wSecond); }}>
          Reset
        </button>
      </div>
      <div className="viz-micro muted">
        Schematic candidate lists. RRF uses only ranks, so the two lists do not need scores on the
        same scale. The report uses k = 3, main weight 1, our weight 0.6, and keeps 40 candidates.
      </div>
    </div>
  );
}
