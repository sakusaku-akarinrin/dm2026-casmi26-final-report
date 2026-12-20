import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface ModelType {
  name: string;
  count: number;
  note?: string;
}

const SHORT: Record<string, string> = {
  'LambdaRank model': 'LTR',
  'LambdaRank models': 'LTR',
  Combiner: 'COMB',
  'Top-10 reorder': 'TOP10',
  'Neural fingerprint model': 'NN',
};

export function StackTree({
  stacks = 5,
  modelsPerStack = [],
  rrfK = 60,
  keep = 40,
}: {
  stacks?: number;
  modelsPerStack?: ModelType[];
  rrfK?: number;
  keep?: number;
}) {
  const [pick, setPick] = useState<{ stack: number; name: string } | null>(null);
  const { ref, inView } = useInView<HTMLDivElement>();

  const flat = modelsPerStack.flatMap((m) =>
    Array.from({ length: m.count }, () => ({ name: m.name, note: m.note })),
  );
  const total = flat.length * stacks;
  const curNote = modelsPerStack.find((m) => m.name === pick?.name)?.note;

  return (
    <div className="viz stack-tree" ref={ref}>
      <div className="st-grid" style={{ gridTemplateColumns: `repeat(${stacks}, minmax(0, 1fr))` }}>
        {Array.from({ length: stacks }, (_, si) => (
          <div key={si} className="st-stack">
            <div className="st-stack-head">Stack {si + 1}</div>
            {flat.map((m, mi) => (
              <button
                key={mi}
                type="button"
                className={`st-model ${pick?.stack === si && pick?.name === m.name ? 'active' : ''} ${inView ? 'in' : ''}`}
                style={{ transitionDelay: `${(si * 5 + mi) * 22}ms` }}
                onClick={() => setPick({ stack: si, name: m.name })}
                title={m.note}
              >
                <span className="st-model-short">{SHORT[m.name] ?? m.name.slice(0, 5).toUpperCase()}</span>
                <span className="st-model-name">{m.name}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="st-foot">
        <div className="st-count">
          <b>{total}</b> models = {stacks} stacks × {flat.length} per stack
        </div>
        <div className="st-merge">
          stacks combined with RRF, equal weights, k = {rrfK} → top {keep}
        </div>
      </div>

      {curNote && (
        <div className="st-note">
          <span className="viz-micro">{pick?.name}</span>
          {curNote}
        </div>
      )}
      {!curNote && (
        <div className="viz-micro muted">Click any model chip to see what it does.</div>
      )}
    </div>
  );
}
