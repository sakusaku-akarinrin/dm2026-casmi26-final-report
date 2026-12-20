import { useInView } from '../../lib/hooks';

interface Phase {
  label: string;
  hours: number;
  note?: string;
}

export function RuntimeGantt({
  limitHours = 9,
  phases = [],
}: {
  limitHours?: number;
  phases?: Phase[];
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const maxHours = Math.max(limitHours, ...phases.map((p) => p.hours), 0.1);

  return (
    <div className="viz runtime-gantt" ref={ref}>
      <div className="rg-axis">
        {[0, 2, 4, 6, 8, 9].filter((h) => h <= maxHours).map((h) => (
          <span key={h} style={{ left: `${(h / maxHours) * 100}%` }}>
            {h}h
          </span>
        ))}
      </div>
      <div className="rg-rows">
        {phases.map((p, i) => (
          <div key={p.label} className="rg-row">
            <div className="rg-label">
              <b>{p.label}</b>
              {p.note && <span>{p.note}</span>}
            </div>
            <div className="rg-track">
              <div
                className={`rg-bar ${i === phases.length - 1 ? 'final' : ''}`}
                style={{
                  width: inView ? `${(p.hours / maxHours) * 100}%` : '0%',
                  transitionDelay: `${i * 140}ms`,
                }}
              />
              <div className="rg-limit" style={{ left: `${(limitHours / maxHours) * 100}%` }}>
                <span>{limitHours}h limit</span>
              </div>
            </div>
            <div className="rg-value">
              {Math.floor(p.hours)}h {Math.round((p.hours % 1) * 60)}m
            </div>
          </div>
        ))}
      </div>
      <div className="viz-micro muted">
        The full run is about 5 h 12 min of the 9 h allowed. Times are from the report's final run.
      </div>
    </div>
  );
}
