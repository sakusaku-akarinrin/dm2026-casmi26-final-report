import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Pair {
  label: string;
  public: number;
  private: number;
}

interface Props {
  pairs?: Pair[];
  rerun?: { a: number; b: number };
}

export function NoiseBand({ pairs = [], rerun }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const { ref, inView } = useInView<HTMLDivElement>();
  const safe = pairs;
  const values = safe.flatMap((p) => [p.public, p.private]);
  const min = Math.floor((Math.min(...values, 0.2) - 0.03) * 20) / 20;
  const max = Math.ceil((Math.max(...values, 0.5) + 0.03) * 20) / 20;
  const pct = (v: number) => ((v - min) / (max - min)) * 100;

  return (
    <div className="viz noise-band" ref={ref}>
      <div className="nb-legend">
        <span><i className="nb-dot pub" /> public</span>
        <span><i className="nb-dot priv" /> private</span>
        <span className="nb-hover-hint">hover a row for the drop</span>
      </div>
      <div className="nb-rows">
        {safe.map((p, i) => {
          const delta = p.private - p.public;
          return (
            <div
              key={p.label}
              className={`nb-row ${hover === i ? 'hover' : ''}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div className="nb-label">{p.label}</div>
              <div className="nb-track">
                <div className="nb-axis-line" />
                <div
                  className="nb-link"
                  style={{
                    left: inView ? `${pct(p.public)}%` : '50%',
                    width: inView ? `${pct(p.private) - pct(p.public)}%` : '0%',
                    transitionDelay: `${i * 120}ms`,
                  }}
                />
                <span
                  className="nb-dot pub"
                  style={{ left: inView ? `${pct(p.public)}%` : '50%', transitionDelay: `${i * 120}ms` }}
                >
                  <em>{p.public.toFixed(3)}</em>
                </span>
                <span
                  className="nb-dot priv"
                  style={{ left: inView ? `${pct(p.private)}%` : '50%', transitionDelay: `${i * 120}ms` }}
                >
                  <em>{p.private.toFixed(3)}</em>
                </span>
              </div>
              <div className="nb-delta">{delta >= 0 ? '+' : ''}{delta.toFixed(3)}</div>
            </div>
          );
        })}
      </div>
      <div className="nb-axis">
        <span>{min.toFixed(2)}</span>
        <span>{((min + max) / 2).toFixed(3)}</span>
        <span>{max.toFixed(2)}</span>
      </div>
      {rerun && (
        <div className="nb-rerun">
          <span className="viz-micro">same final configuration, rerun</span>
          <b>{rerun.a.toFixed(3)}</b> vs <b>{rerun.b.toFixed(3)}</b>
          <span className="muted"> a difference of about 0.01 is near the noise level</span>
        </div>
      )}
    </div>
  );
}
