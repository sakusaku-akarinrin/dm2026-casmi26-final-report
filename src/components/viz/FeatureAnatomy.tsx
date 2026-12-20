import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface FeatureItem {
  name: string;
  desc?: string;
  times?: number;
}

interface FeatureStat {
  name: string;
  desc?: string;
}

interface Group {
  name: string;
  count: number;
  examples?: string;
  summary?: string;
  items?: FeatureItem[];
  stats?: FeatureStat[];
}

const COLORS = ['#62d7e6', '#ffb454', '#b4a0ff', '#b6e35a', '#f78fb3'];

export function FeatureAnatomy({ groups = [] }: { groups?: Group[] }) {
  const safe = groups.length ? groups : [];
  const [active, setActive] = useState(0);
  const { ref, inView } = useInView<HTMLDivElement>();
  const total = safe.reduce((a, g) => a + g.count, 0);
  const cur = safe[Math.min(active, safe.length - 1)];

  return (
    <div className="viz feature-anatomy" ref={ref}>
      <div className="fa-top">
        <div>
          <div className="viz-micro">features per query-candidate pair</div>
          <div className="fa-total">{total}</div>
        </div>
        <div className="fa-bar" role="group" aria-label="Feature groups">
          {safe.map((g, i) => (
            <button
              key={g.name}
              type="button"
              className={`fa-seg ${i === active ? 'active' : ''}`}
              style={{
                width: inView ? `${(g.count / total) * 100}%` : '0%',
                background: COLORS[i % COLORS.length],
                transitionDelay: `${i * 90}ms`,
              }}
              onClick={() => setActive(i)}
              title={`${g.name}: ${g.count}`}
            >
              <span>{g.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="fa-legend">
        {safe.map((g, i) => (
          <button
            key={g.name}
            type="button"
            className={`fa-legend-item ${i === active ? 'active' : ''}`}
            onClick={() => setActive(i)}
          >
            <i style={{ background: COLORS[i % COLORS.length] }} />
            <span className="fa-legend-name">{g.name}</span>
            <span className="fa-legend-count">{g.count}</span>
          </button>
        ))}
      </div>

      {cur && (
        <div className="fa-detail">
          <div className="fa-detail-head">
            <span className="fa-detail-name">{cur.name}</span>
            <span className="fa-detail-count">{cur.count} of {total}</span>
          </div>
          {cur.summary && <p className="fa-summary">{cur.summary}</p>}
          {cur.stats && cur.stats.length > 0 && (
            <div className="fa-stats">
              <span className="viz-micro">each row has {cur.stats.length} columns</span>
              {cur.stats.map((st) => (
                <span className="fa-stat" key={st.name}>
                  <b>{st.name}</b> {st.desc}
                </span>
              ))}
            </div>
          )}
          {cur.items && cur.items.length > 0 ? (
            <div className="fa-items">
              {cur.items.map((it) => (
                <div className="fa-item" key={it.name}>
                  <code className="fa-item-name">{it.name}</code>
                  {it.desc ? <span className="fa-item-desc">{it.desc}</span> : <span />}
                  {it.times && it.times > 1 ? <span className="fa-item-times">×{it.times}</span> : null}
                </div>
              ))}
            </div>
          ) : (
            <p>{cur.examples ?? 'No description.'}</p>
          )}
        </div>
      )}
      <div className="viz-micro muted">
        Click any group to list its features. Model input is evidence only: never the candidate's SMILES, formula or identity.
      </div>
    </div>
  );
}
