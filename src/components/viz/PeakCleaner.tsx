import { useMemo, useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Peak {
  mz: number;
  intensity: number;
}

function makePeaks(): Peak[] {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const peaks: Peak[] = [];
  for (let i = 0; i < 220; i++) {
    const mz = 50 + rnd() * 450;
    const r = rnd();
    const intensity = r < 0.06 ? 55 + rnd() * 45 : 0.4 + rnd() * 14;
    peaks.push({ mz, intensity });
  }
  peaks.push({ mz: 142, intensity: 100 });
  return peaks;
}

export function PeakCleaner({
  floorPct = 1,
  cap = 128,
  minSpacing = 0.04,
}: {
  floorPct?: number;
  cap?: number;
  minSpacing?: number;
}) {
  const [floor, setFloor] = useState(floorPct);
  const [limit, setLimit] = useState(cap);
  const [sqrt, setSqrt] = useState(true);
  const { ref, inView } = useInView<HTMLDivElement>();

  const peaks = useMemo(makePeaks, []);
  const base = Math.max(...peaks.map((p) => p.intensity));
  const afterFloor = peaks.filter((p) => p.intensity >= (floor / 100) * base);
  const sorted = [...afterFloor].sort((a, b) => b.intensity - a.intensity);
  const keptSet = new Set(sorted.slice(0, limit).map((p) => p.mz));

  const maxShown = base;
  const h = (v: number) => {
    const x = v / maxShown;
    return (sqrt ? Math.sqrt(x) : x) * 100;
  };

  return (
    <div className="viz peak-cleaner" ref={ref} onKeyDown={(e) => e.stopPropagation()}>
      <div className="pc-bars" aria-label="Synthetic spectrum">
        {peaks.map((p, i) => {
          const kept = keptSet.has(p.mz);
          return (
            <div
              key={i}
              className={`pc-bar ${kept ? 'kept' : 'removed'}`}
              style={{
                height: inView ? `${Math.max(h(p.intensity), 1.5)}%` : '0%',
                transitionDelay: `${Math.min(i * 2, 300)}ms`,
              }}
              title={`m/z ${p.mz.toFixed(1)} · ${p.intensity.toFixed(1)}%${kept ? '' : ' (removed)'}`}
            />
          );
        })}
      </div>

      <div className="pc-stats">
        <div><b>{peaks.length}</b><span>peaks in</span></div>
        <div><b>{keptSet.size}</b><span>peaks kept</span></div>
        <div><b>{afterFloor.length - keptSet.size}</b><span>cut by the cap</span></div>
      </div>

      <div className="pc-controls">
        <label>
          <span>Intensity floor: {floor.toFixed(1)}% of base peak</span>
          <input
            type="range"
            min={0}
            max={5}
            step={0.1}
            value={floor}
            onChange={(e) => setFloor(Number(e.target.value))}
          />
        </label>
        <label>
          <span>Peak cap: {limit}</span>
          <input
            type="range"
            min={32}
            max={256}
            step={8}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          />
        </label>
        <label className="pc-check">
          <input type="checkbox" checked={sqrt} onChange={(e) => setSqrt(e.target.checked)} />
          square-root intensities
        </label>
      </div>
      <div className="viz-micro muted">
        Synthetic spectrum for illustration. The report's order: remove peaks below 1% of the base
        peak, keep at most 128 strongest, square root and normalise, then ms_entropy with {minSpacing} Da
        minimum spacing.
      </div>
    </div>
  );
}
