import { useMemo, useState } from 'react';
import { useInView } from '../../lib/hooks';

interface GNode {
  id: number;
  label: string;
  mass: number;
  x: number;
  y: number;
}

const NODES: GNode[] = [
  { id: 0, label: 'C', mass: 12, x: 60, y: 170 },
  { id: 1, label: 'C', mass: 12, x: 145, y: 110 },
  { id: 2, label: 'O', mass: 16, x: 260, y: 80 },
  { id: 3, label: 'C', mass: 12, x: 370, y: 120 },
  { id: 4, label: 'C', mass: 12, x: 445, y: 210 },
  { id: 5, label: 'N', mass: 14, x: 380, y: 270 },
  { id: 6, label: 'C', mass: 12, x: 545, y: 250 },
];

const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [4, 6],
];

const TARGET_CUTS = [1, 4];
const TARGET_MASSES = [24, 52, 14];

function components(cuts: number[]) {
  const adj = new Map<number, number[]>();
  NODES.forEach((n) => adj.set(n.id, []));
  EDGES.forEach(([a, b], i) => {
    if (cuts.includes(i)) return;
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  });
  const seen = new Set<number>();
  const comps: number[][] = [];
  NODES.forEach((n) => {
    if (seen.has(n.id)) return;
    const stack = [n.id];
    const comp: number[] = [];
    seen.add(n.id);
    while (stack.length) {
      const cur = stack.pop()!;
      comp.push(cur);
      for (const nb of adj.get(cur)!) {
        if (!seen.has(nb)) {
          seen.add(nb);
          stack.push(nb);
        }
      }
    }
    comps.push(comp.sort((a, b) => a - b));
  });
  return comps;
}

function compMass(comp: number[]) {
  return comp.reduce((a, id) => a + (NODES.find((n) => n.id === id)?.mass ?? 0), 0);
}

function multisetMatch(produced: number[], target: number[]) {
  const p = [...produced].sort((a, b) => a - b);
  const t = [...target].sort((a, b) => a - b);
  let i = 0;
  let j = 0;
  let hit = 0;
  while (i < p.length && j < t.length) {
    if (p[i] === t[j]) {
      hit++;
      i++;
      j++;
    } else if (p[i] < t[j]) i++;
    else j++;
  }
  return hit;
}

export function SpectrumLab({ maxCuts = 2 }: { maxCuts?: number }) {
  const [cuts, setCuts] = useState<number[]>([]);
  const { ref, inView } = useInView<HTMLDivElement>();

  const comps = useMemo(() => components(cuts), [cuts]);
  const masses = useMemo(() => comps.map(compMass), [comps]);
  const hits = multisetMatch(masses, TARGET_MASSES);

  function toggleEdge(i: number) {
    setCuts((prev) => {
      if (prev.includes(i)) return prev.filter((x) => x !== i);
      if (prev.length >= maxCuts) return prev;
      return [...prev, i];
    });
  }

  const compColor = (id: number) => {
    const ci = comps.findIndex((c) => c.includes(id));
    return ['#ffb454', '#62d7e6', '#b6e35a', '#f78fb3', '#b4a0ff'][ci % 5];
  };

  const chartW = 600;
  const chartH = 130;
  const maxMass = 62;
  const x = (m: number) => 28 + (m / maxMass) * (chartW - 40);

  return (
    <div className="viz spectrum-lab" ref={ref}>
      <div className="sl-head">
        <div>
          <div className="viz-micro">schematic molecule</div>
          <div className="sl-title">Cut up to {maxCuts} bonds. Match the measured peaks.</div>
        </div>
        <div className="sl-score">
          <span className={hits === TARGET_MASSES.length ? 'ok' : ''}>{hits}</span> / {TARGET_MASSES.length} peaks explained
        </div>
      </div>

      <svg viewBox="0 0 640 300" className="sl-graph" role="img" aria-label="Schematic molecule graph">
        {EDGES.map(([a, b], i) => {
          const na = NODES[a];
          const nb = NODES[b];
          const cut = cuts.includes(i);
          return (
            <g key={i}>
              <line
                x1={na.x}
                y1={na.y}
                x2={nb.x}
                y2={nb.y}
                className={`sl-edge ${cut ? 'cut' : ''}`}
              />
              <line
                x1={na.x}
                y1={na.y}
                x2={nb.x}
                y2={nb.y}
                className="sl-edge-hit"
                onClick={() => toggleEdge(i)}
              >
                <title>{cut ? 'Undo this cut' : 'Cut this bond'}</title>
              </line>
              {cut && (
                <circle
                  cx={(na.x + nb.x) / 2}
                  cy={(na.y + nb.y) / 2}
                  r={7}
                  className="sl-cut-mark"
                />
              )}
            </g>
          );
        })}
        {NODES.map((n) => {
          const col = compColor(n.id);
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r={21} fill={col} className="sl-node" />
              <text x={n.x} y={n.y + 6} textAnchor="middle" className="sl-node-label">
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="sl-frags">
        <div className="viz-micro">fragment masses from your cuts</div>
        <div className="sl-chips">
          {masses.map((m, i) => (
            <span key={i} className={`sl-chip ${TARGET_MASSES.includes(m) ? 'hit' : ''}`}>
              {m} Da
            </span>
          ))}
          {cuts.length === 0 && <span className="sl-hint">No cuts yet. Click a bond in the graph.</span>}
        </div>
      </div>

      <svg viewBox={`0 0 ${chartW} ${chartH}`} className="sl-chart" role="img" aria-label="Measured peaks and produced fragments">
        <line x1="24" y1={chartH - 24} x2={chartW - 8} y2={chartH - 24} className="sl-axis" />
        {TARGET_MASSES.map((m, i) => {
          const h = [52, 84, 64][i] ?? 60;
          return (
            <g key={`t${m}`}>
              <rect
                x={x(m) - 7}
                y={chartH - 24 - (inView ? h : 0)}
                width={14}
                height={inView ? h : 0}
                rx={3}
                className="sl-peak-measured"
                style={{ transitionDelay: `${i * 120}ms` }}
              />
              <text x={x(m)} y={chartH - 8} textAnchor="middle" className="sl-peak-label">
                {m}
              </text>
            </g>
          );
        })}
        {masses.map((m, i) => {
          const h = Math.min(64, 18 + m * 0.9);
          return (
            <rect
              key={`p${i}`}
              x={x(m) + 6}
              y={chartH - 24 - (inView ? h : 0)}
              width={7}
              height={inView ? h : 0}
              rx={2}
              className="sl-peak-produced"
              style={{ transitionDelay: `${140 + i * 60}ms` }}
            />
          );
        })}
      </svg>
      <div className="sl-legend">
        <span><i className="sw measured" /> measured peaks</span>
        <span><i className="sw produced" /> fragments your cuts produce</span>
      </div>
      <div className="viz-actions">
        <button type="button" onClick={() => setCuts(TARGET_CUTS)}>Reveal the two bonds</button>
        <button type="button" onClick={() => setCuts([])}>Reset</button>
      </div>
    </div>
  );
}
