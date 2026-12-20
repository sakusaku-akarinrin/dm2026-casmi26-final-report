import { useMemo, useState } from 'react';
import { useInView } from '../../lib/hooks';

const PROTON = 1.007276;
const SODIUM = 22.989218;

const ADDUCTS: Record<string, (mz: number) => number> = {
  '[M+H]+': (mz) => mz - PROTON,
  '[M+Na]+': (mz) => mz - SODIUM,
  '[M-H]-': (mz) => mz + PROTON,
  '[M+2H]2+': (mz) => mz * 2 - 2 * PROTON,
  '[2M+H]+': (mz) => (mz - PROTON) / 2,
};

const OFFSETS = [-32, -25, -21, -16, -11, -7, -3, 0, 2, 5, 9, 14, 19, 24, 31];

export function MassWindow({
  ppm = 20,
  precursorMz = 301.14,
  adduct = '[M+H]+',
}: {
  ppm?: number;
  precursorMz?: number;
  adduct?: string;
}) {
  const [tol, setTol] = useState(ppm);
  const [ad, setAd] = useState(adduct in ADDUCTS ? adduct : '[M+H]+');
  const [mz, setMz] = useState(String(precursorMz));
  const { ref, inView } = useInView<HTMLDivElement>();

  const parsedMz = Number.parseFloat(mz);
  const neutral = useMemo(() => {
    if (!Number.isFinite(parsedMz) || parsedMz <= 0) return 0;
    return ADDUCTS[ad](parsedMz);
  }, [parsedMz, ad]);

  const windowDa = neutral * tol * 1e-6;
  const inside = OFFSETS.filter((o) => Math.abs(o) <= tol);

  return (
    <div className="viz mass-window" ref={ref} onKeyDown={(e) => e.stopPropagation()}>
      <div className="mw-controls">
        <label>
          <span>Adduct</span>
          <select value={ad} onChange={(e) => setAd(e.target.value)}>
            {Object.keys(ADDUCTS).map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Precursor m/z</span>
          <input
            type="number"
            step="0.01"
            value={mz}
            onChange={(e) => setMz(e.target.value)}
          />
        </label>
        <label className="mw-slider">
          <span>Tolerance ±{tol} ppm</span>
          <input
            type="range"
            min={2}
            max={50}
            step={1}
            value={tol}
            onChange={(e) => setTol(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="mw-result">
        <div>
          <div className="viz-micro">neutral mass</div>
          <div className="mw-mass">{neutral.toFixed(4)} Da</div>
        </div>
        <div>
          <div className="viz-micro">mass window</div>
          <div className="mw-window">±{windowDa.toFixed(4)} Da</div>
        </div>
        <div>
          <div className="viz-micro">candidates inside</div>
          <div className="mw-count">
            {inside.length} <span>/ {OFFSETS.length}</span>
          </div>
        </div>
      </div>

      <div className="mw-scatter">
        <div className="mw-axis">
          <span>-40 ppm</span>
          <span>0</span>
          <span>+40 ppm</span>
        </div>
        <div className="mw-track">
          <div
            className="mw-window-band"
            style={{
              width: inView ? `${(tol / 40) * 50 * 2}%` : '0%',
              left: `${50 - (tol / 40) * 50}%`,
            }}
          />
          {OFFSETS.map((o, i) => {
            const inWin = Math.abs(o) <= tol;
            return (
              <div
                key={o}
                className={`mw-dot ${inWin ? 'in' : 'out'}`}
                style={{
                  left: `${50 + (o / 40) * 50}%`,
                  top: `${18 + ((i * 37) % 68)}%`,
                  opacity: inView ? 1 : 0,
                  transitionDelay: `${i * 35}ms`,
                }}
                title={`${o > 0 ? '+' : ''}${o} ppm`}
              />
            );
          })}
        </div>
        <div className="viz-micro muted">
          illustrative candidate masses around 300 Da; the ±{tol} ppm window is the report's rule
        </div>
      </div>

      <div className="mw-note">
        Many structures share a formula and a mass, so they all enter through the same window.
      </div>
    </div>
  );
}
