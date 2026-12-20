import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Props {
  flaggedRows?: number;
  flaggedPct?: number;
  goodAt20ppmPct?: number;
  wrongPpm?: number;
  rightPpm?: number;
}

export function PrecursorFix({
  flaggedRows = 52460,
  flaggedPct = 2.07,
  goodAt20ppmPct = 44,
  wrongPpm = 2400,
  rightPpm = 1.3,
}: Props) {
  const [mode, setMode] = useState<'wrong' | 'fixed'>('wrong');
  const { ref, inView } = useInView<HTMLDivElement>();

  const dots = 1000;
  const lit = Math.round((flaggedPct / 100) * dots);

  return (
    <div className="viz precursor-fix" ref={ref}>
      <div className="pf-toggle">
        <button type="button" className={mode === 'wrong' ? 'active' : ''} onClick={() => setMode('wrong')}>
          Shipped column
        </button>
        <button type="button" className={mode === 'fixed' ? 'active' : ''} onClick={() => setMode('fixed')}>
          Recomputed from formula
        </button>
      </div>

      <div className="pf-main">
        <div className="pf-number">
          <div className="viz-micro">example precursor error</div>
          <div className={`pf-ppm ${mode === 'wrong' ? 'bad' : 'good'}`}>
            {mode === 'wrong' ? '~2,400' : '~1.3'} ppm
          </div>
          <div className="pf-sub">
            {mode === 'wrong'
              ? 'one hydrogen too many in a formate adduct'
              : 'recomputed from the molecular formula and normalised adduct'}
          </div>
        </div>
        <div className="pf-dots" aria-label="Share of flagged rows">
          {Array.from({ length: dots }, (_, i) => (
            <span
              key={i}
              className={i < lit ? 'lit' : ''}
              style={{
                opacity: inView ? 1 : 0,
                transitionDelay: `${(i % 100) * 4}ms`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="pf-stats">
        <div>
          <b>{flaggedRows.toLocaleString('en-US')}</b>
          <span>flagged rows</span>
        </div>
        <div>
          <b>{flaggedPct}%</b>
          <span>of the training file</span>
        </div>
        <div>
          <b>{goodAt20ppmPct}%</b>
          <span>of flagged rows would have been good at a 20 ppm filter</span>
        </div>
      </div>
      <div className="viz-micro muted">
        The team recomputed the error, but did not measure the effect of this fix on the
        leaderboard.
      </div>
    </div>
  );
}
