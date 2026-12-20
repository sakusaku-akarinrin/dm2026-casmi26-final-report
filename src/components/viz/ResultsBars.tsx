import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Series {
  name: string;
  values: number[];
}

interface Props {
  unit?: string;
  max?: number;
  categories?: string[];
  series?: Series[];
  reference?: { label: string; value: number };
  highlight?: number;
  note?: string;
}

export function ResultsBars({
  unit = 'MRR@25',
  max,
  categories = [],
  series = [],
  reference,
  highlight,
  note,
}: Props) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [hover, setHover] = useState<{ c: number; s: number } | null>(null);

  const visSeries = series.filter((s) => !hidden[s.name]);
  const dataMax = Math.max(
    ...series.flatMap((s) => s.values),
    reference?.value ?? 0,
    0.01,
  );
  const top = max ?? Math.ceil(dataMax * 12) / 10;

  return (
    <div className="viz results-bars" ref={ref}>
      <div className="rb-legend">
        {series.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={`rb-legend-item ${hidden[s.name] ? 'off' : ''}`}
            onClick={() => setHidden((h) => ({ ...h, [s.name]: !h[s.name] }))}
          >
            <i className={`rb-swatch s${i}`} />
            {s.name}
          </button>
        ))}
        <span className="rb-unit">{unit}</span>
      </div>

      <div className="rb-chart">
        <div className="rb-yaxis">
          {[1, 0.75, 0.5, 0.25, 0].map((f) => (
            <span key={f} style={{ bottom: `${f * 100}%` }}>{(top * f).toFixed(2)}</span>
          ))}
        </div>
        {reference && (
          <div className="rb-ref" style={{ bottom: `${(reference.value / top) * 100}%` }}>
            <span>{reference.label} {reference.value.toFixed(3)}</span>
          </div>
        )}
        <div className="rb-groups">
          {categories.map((cat, ci) => (
            <div key={cat} className={`rb-group ${highlight === ci ? 'highlight' : ''}`}>
              <div className="rb-bars">
                {visSeries.map((s, si) => {
                  const origIndex = series.findIndex((x) => x.name === s.name);
                  const v = s.values[ci] ?? 0;
                  const isHover = hover?.c === ci && hover?.s === origIndex;
                  return (
                    <div
                      key={s.name}
                      className={`rb-bar-wrap ${isHover ? 'hover' : ''}`}
                      onMouseEnter={() => setHover({ c: ci, s: origIndex })}
                      onMouseLeave={() => setHover(null)}
                    >
                      <span className={`rb-value ${isHover ? 'show' : ''}`}>{v.toFixed(3)}</span>
                      <div
                        className={`rb-bar s${origIndex}`}
                        style={{
                          height: inView ? `${(v / top) * 100}%` : '0%',
                          transitionDelay: `${ci * 80 + origIndex * 60}ms`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="rb-cat">{cat}</div>
            </div>
          ))}
        </div>
      </div>
      {note && <div className="viz-micro muted">{note}</div>}
    </div>
  );
}
