import { useMemo } from 'react';

export function CoverArt() {
  const peaks = useMemo(() => {
    let seed = 11;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 140 }, (_, i) => {
      const r = rnd();
      const h = r < 0.08 ? 45 + rnd() * 55 : 4 + rnd() * 30;
      return { x: (i / 140) * 100, h, w: 0.35 + rnd() * 0.35 };
    });
  }, []);

  return (
    <svg className="cover-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="peakFade" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ffb454" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffb454" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {peaks.map((p, i) => (
        <rect
          key={i}
          x={p.x}
          y={100 - p.h}
          width={p.w}
          height={p.h}
          fill="url(#peakFade)"
          className="cover-peak"
          style={{ animationDelay: `${i * 18}ms` }}
        />
      ))}
    </svg>
  );
}
