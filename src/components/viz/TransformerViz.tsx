import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Props {
  params?: number;
  queries?: number;
  rightFormula?: number;
  unseen?: number;
  correctUnseen?: number;
  loss?: number;
}

export function TransformerViz({
  params = 7550000,
  queries = 300,
  rightFormula = 141,
  unseen = 150,
  correctUnseen = 0,
  loss = 0.726,
}: Props) {
  const [focus, setFocus] = useState<'formula' | 'structure'>('formula');
  const { ref, inView } = useInView<HTMLDivElement>();

  const qDots = Math.max(queries, 1);
  const uDots = Math.max(unseen, 1);

  return (
    <div className="viz transformer-viz" ref={ref}>
      <div className="tv-head">
        <div>
          <div className="viz-micro">small spectrum-to-SMILES transformer</div>
          <div className="tv-params">{(params / 1e6).toFixed(2)}M parameters</div>
        </div>
        <div className="tv-loss">
          <b>{loss}</b>
          <span>nats per token (training loss plateau)</span>
        </div>
      </div>

      <div className="tv-grids">
        <button
          type="button"
          className={`tv-panel ${focus === 'formula' ? 'active' : ''}`}
          onClick={() => setFocus('formula')}
        >
          <div className="tv-panel-head">
            <span>Right formula</span>
            <b>{rightFormula} / {queries}</b>
          </div>
          <div className="tv-dots">
            {Array.from({ length: qDots }, (_, i) => (
              <span
                key={i}
                className={i < rightFormula ? 'on formula' : ''}
                style={{
                  opacity: inView ? 1 : 0,
                  transitionDelay: `${(i % 60) * 5}ms`,
                }}
              />
            ))}
          </div>
          <div className="tv-panel-note">queries that received at least one candidate with the correct formula</div>
        </button>

        <button
          type="button"
          className={`tv-panel ${focus === 'structure' ? 'active' : ''}`}
          onClick={() => setFocus('structure')}
        >
          <div className="tv-panel-head">
            <span>Correct structure</span>
            <b>{correctUnseen} / {unseen}</b>
          </div>
          <div className="tv-dots">
            {Array.from({ length: uDots }, (_, i) => (
              <span
                key={i}
                className={i < correctUnseen ? 'on structure' : ''}
                style={{
                  opacity: inView ? 1 : 0,
                  transitionDelay: `${(i % 50) * 5}ms`,
                }}
              />
            ))}
          </div>
          <div className="tv-panel-note">unseen molecules that received the correct structure</div>
        </button>
      </div>
      <div className="viz-micro muted">
        The formula constraint did most of the work. The model learned what valid SMILES strings
        look like rather than how peaks determine bonds.
      </div>
    </div>
  );
}
