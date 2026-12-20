import { useState } from 'react';
import { useInView } from '../../lib/hooks';

export function IsomerShare({ share = 92.4 }: { share?: number }) {
  const [mode, setMode] = useState<'mass' | 'frag'>('mass');
  const { ref, inView } = useInView<HTMLDivElement>();
  const r = 54;
  const c = 2 * Math.PI * r;
  const dash = (share / 100) * c;

  const candidates = [
    { id: 'A', bars: [0.85, 0.3, 0.2, 0.6], truth: false },
    { id: 'B', bars: [0.25, 0.8, 0.55, 0.15], truth: true },
    { id: 'C', bars: [0.5, 0.2, 0.85, 0.4], truth: false },
  ];

  return (
    <div className="viz isomer-share" ref={ref}>
      <div className="is-head">
        <div className="is-donut">
          <svg viewBox="0 0 140 140" role="img" aria-label={`${share}% share`}>
            <circle cx="70" cy="70" r={r} className="is-ring-bg" />
            <circle
              cx="70"
              cy="70"
              r={r}
              className="is-ring"
              strokeDasharray={`${inView ? dash : 0} ${c}`}
              transform="rotate(-90 70 70)"
            />
          </svg>
          <div className="is-donut-label">
            <b>{share}%</b>
            <span>same formula</span>
          </div>
        </div>
        <div>
          <div className="viz-micro">wrong rank 1 answers</div>
          <p className="is-copy">
            On a 300-molecule held-out set, {share}% of the wrong first choices had exactly the
            same molecular formula as the correct structure.
          </p>
        </div>
      </div>

      <div className="is-toggle" role="group" aria-label="Evidence view">
        <button type="button" className={mode === 'mass' ? 'active' : ''} onClick={() => setMode('mass')}>
          Mass only
        </button>
        <button type="button" className={mode === 'frag' ? 'active' : ''} onClick={() => setMode('frag')}>
          Fragment evidence
        </button>
      </div>

      <div className="is-list">
        {candidates.map((cand) => (
          <div key={cand.id} className={`is-candidate ${mode === 'frag' && cand.truth ? 'truth' : ''}`}>
            <div className="is-candidate-id">Isomer {cand.id}</div>
            <div className="is-candidate-mass">same formula, same mass</div>
            {mode === 'mass' ? (
              <div className="is-flat">mass cannot separate it</div>
            ) : (
              <div className="is-bars">
                {cand.bars.map((b, i) => (
                  <span key={i} style={{ height: `${b * 100}%` }} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="viz-micro muted">
        schematic isomers; the fragment bars stand in for how well each structure explains the peaks
      </div>
    </div>
  );
}
