import { useMemo, useState } from 'react';
import { useInView } from '../../lib/hooks';

const DEFAULT = [1, 1, 2, 4, 8, 25, 0, 0];

export function MrrExplorer({ samples }: { samples?: number[] }) {
  const initial = (samples && samples.length ? samples : DEFAULT).slice(0, 8);
  const [ranks, setRanks] = useState<number[]>(initial);
  const { ref, inView } = useInView<HTMLDivElement>();

  const mrr = useMemo(
    () => ranks.reduce((a, r) => a + (r > 0 ? 1 / r : 0), 0) / ranks.length,
    [ranks],
  );
  const setRank = (i: number, v: number) =>
    setRanks((prev) => prev.map((r, j) => (j === i ? v : r)));

  return (
    <div className="viz mrr-explorer" ref={ref} onKeyDown={(e) => e.stopPropagation()}>
      <div className="mrr-head">
        <div>
          <div className="viz-micro">Mean reciprocal rank at 25</div>
          <div className="mrr-value">{mrr.toFixed(3)}</div>
          <div className="viz-micro muted">illustrative sample of {ranks.length} queries</div>
        </div>
        <div className="mrr-formula">
          <span>MRR@25 =</span>
          <span className="frac">
            <span>1</span>
            <span>N</span>
          </span>
          <span>× Σ</span>
          <span className="frac">
            <span>1</span>
            <span>r</span>
          </span>
        </div>
      </div>

      <div className="mrr-curve" aria-label="Credit by rank">
        {Array.from({ length: 25 }, (_, i) => {
          const r = i + 1;
          const h = (1 / r) * 100;
          const hit = ranks.includes(r);
          return (
            <div key={r} className={`mrr-bar ${hit ? 'hit' : ''}`} title={`rank ${r}: ${(1 / r).toFixed(3)}`}>
              <div className="mrr-bar-fill" style={{ height: inView ? `${h}%` : '0%', transitionDelay: `${i * 12}ms` }} />
              <span className="mrr-bar-label">{r}</span>
            </div>
          );
        })}
      </div>

      <div className="mrr-samples">
        {ranks.map((r, i) => (
          <div key={i} className="mrr-sample">
            <div className="mrr-sample-top">
              <span className="viz-micro">query {i + 1}</span>
              <span className={`mrr-chip ${r === 0 ? 'miss' : ''}`}>{r === 0 ? 'miss' : `rank ${r}`}</span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={r}
              onChange={(e) => setRank(i, Number(e.target.value))}
              aria-label={`Rank for query ${i + 1}`}
            />
            <div className="mrr-sample-credit">{r === 0 ? '0.000' : (1 / r).toFixed(3)}</div>
          </div>
        ))}
      </div>

      <div className="viz-actions">
        <button type="button" onClick={() => setRanks(ranks.map(() => 1))}>
          All rank 1
        </button>
        <button type="button" onClick={() => setRanks(initial)}>
          Reset
        </button>
      </div>
    </div>
  );
}
