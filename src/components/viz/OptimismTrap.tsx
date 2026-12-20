import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Gain {
  label: string;
  value: number;
}

interface Props {
  local?: number;
  leaderboard?: number;
  gains?: Gain[];
}

export function OptimismTrap({ local = 0.856, leaderboard = 0.138, gains = [] }: Props) {
  const [view, setView] = useState<'scores' | 'gains'>('scores');
  const { ref, inView } = useInView<HTMLDivElement>();
  const maxGain = Math.max(...gains.map((g) => g.value), 0.01);

  return (
    <div className="viz optimism-trap" ref={ref}>
      <div className="ot-toggle">
        <button type="button" className={view === 'scores' ? 'active' : ''} onClick={() => setView('scores')}>
          Same ranker, two worlds
        </button>
        <button type="button" className={view === 'gains' ? 'active' : ''} onClick={() => setView('gains')}>
          GLACIER gain by set
        </button>
      </div>

      {view === 'scores' ? (
        <div className="ot-scores">
          <div className="ot-score-card">
            <div className="viz-micro">local development score</div>
            <div className="ot-value local">{local.toFixed(3)}</div>
            <div className="ot-bar"><span style={{ width: inView ? `${local * 100}%` : '0%' }} /></div>
            <p>The truth is almost always in the candidate list. This measures ranking, not reach.</p>
          </div>
          <div className="ot-score-card">
            <div className="viz-micro">public leaderboard score</div>
            <div className="ot-value lb">{leaderboard.toFixed(3)}</div>
            <div className="ot-bar"><span style={{ width: inView ? `${leaderboard * 100}%` : '0%', transitionDelay: '120ms' }} /></div>
            <p>Many test structures are missing from the catalogue, so reach limits the score.</p>
          </div>
        </div>
      ) : (
        <div className="ot-gains">
          {gains.map((g, i) => (
            <div key={g.label} className="ot-gain-row">
              <div className="ot-gain-label">{g.label}</div>
              <div className="ot-gain-track">
                <div
                  className={`ot-gain-bar ${i === 0 ? 'optimistic' : ''}`}
                  style={{ width: inView ? `${(g.value / maxGain) * 100}%` : '0%', transitionDelay: `${i * 110}ms` }}
                />
              </div>
              <div className="ot-gain-value">{g.value.toFixed(3)}</div>
            </div>
          ))}
        </div>
      )}

      <div className="viz-micro muted">
        A local set that always contains the truth makes every improvement look bigger than it is.
      </div>
    </div>
  );
}
