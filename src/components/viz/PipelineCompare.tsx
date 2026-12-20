import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Stage {
  label: string;
  note?: string;
  detail?: string;
}

interface Pipeline {
  id?: string;
  name: string;
  subtitle?: string;
  stages?: Stage[];
  input?: string;
  output?: string;
  footnote?: string;
}

export function PipelineCompare({ pipelines = [] }: { pipelines?: Pipeline[] }) {
  const safe = pipelines.length
    ? pipelines
    : [
        {
          name: 'No pipelines',
          subtitle: 'No pipeline data was provided.',
          stages: [{ label: 'Empty', detail: 'No stages were provided.' }],
        },
      ];
  const [activePipe, setActivePipe] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const { ref, inView } = useInView<HTMLDivElement>();
  const cur = safe[Math.min(activePipe, safe.length - 1)];
  const stages = cur.stages ?? [];
  const curStage = stages[Math.min(activeStage, Math.max(stages.length - 1, 0))];

  const pickPipe = (i: number) => {
    setActivePipe(i);
    setActiveStage(0);
  };

  return (
    <div className="viz pipeline-compare" ref={ref}>
      <div className="pc-tabs" role="tablist" aria-label="Pipelines">
        {safe.map((p, i) => (
          <button
            key={p.id ?? p.name ?? i}
            type="button"
            role="tab"
            aria-selected={i === activePipe}
            className={`pc-tab ${i === activePipe ? 'active' : ''}`}
            onClick={() => pickPipe(i)}
          >
            <span className="pc-tab-name">{p.name}</span>
            {p.subtitle && <span className="pc-tab-sub">{p.subtitle}</span>}
          </button>
        ))}
      </div>

      <div className="pc-flow">
        {stages.map((st, si) => (
          <div className="pc-stage-wrap" key={`${st.label}-${si}`}>
            <button
              type="button"
              className={`pm-stage pc-stage ${inView ? 'in' : ''} ${si === activeStage ? 'active' : ''}`}
              style={{ transitionDelay: `${si * 65}ms` }}
              onClick={() => setActiveStage(si)}
            >
              <span className="pm-index">{String(si + 1).padStart(2, '0')}</span>
              <span className="pm-label">{st.label}</span>
              {st.note && <span className="pm-note">{st.note}</span>}
            </button>
            {si < stages.length - 1 && (
              <span
                className={`pm-arrow ${inView ? 'in' : ''}`}
                style={{ transitionDelay: `${140 + si * 65}ms` }}
              >
                <span />
              </span>
            )}
          </div>
        ))}
      </div>

      {curStage && (
        <div className="pc-detail">
          <div className="viz-micro">
            stage {Math.min(activeStage, stages.length - 1) + 1} of {stages.length}
          </div>
          <div className="pc-detail-title">{curStage.label}</div>
          <p>{curStage.detail ?? curStage.note ?? 'Click another stage to see what happens there.'}</p>
        </div>
      )}

      {(cur.input || cur.output) && (
        <div className="pc-io">
          {cur.input && (
            <span>
              <b>input</b> {cur.input}
            </span>
          )}
          {cur.output && (
            <span>
              <b>output</b> {cur.output}
            </span>
          )}
        </div>
      )}

      {cur.footnote && <div className="pc-foot">{cur.footnote}</div>}
      <div className="viz-micro muted">
        Click a pipeline to switch. Click any stage to see what happens there.
      </div>
    </div>
  );
}
