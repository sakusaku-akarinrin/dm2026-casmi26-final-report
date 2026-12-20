import type { CSSProperties } from 'react';
import type { Block } from '../../types';
import { DataTable } from './DataTable';
import { Formula } from './Formula';
import { Quiz } from './Quiz';
import { Glossary } from './Glossary';
import { Contributors } from './Contributors';
import { References } from './References';
import { VizRenderer } from '../viz/VizRenderer';

function styleFor(i: number): CSSProperties {
  return { ['--d' as string]: `${Math.min(i, 9) * 70}ms` } as CSSProperties;
}

export function BlockView({ block, index }: { block: Block; index: number }) {
  const style = styleFor(index);
  if (block.type === 'viz') {
    return (
      <div className={`blk viz-block anim ${block.span === 'side' ? 'viz-side' : 'viz-full'}`} style={style}>
        {block.title && <div className="viz-title">{block.title}</div>}
        <VizRenderer name={block.viz} props={block.props} />
        {block.caption && <div className="viz-caption">{block.caption}</div>}
      </div>
    );
  }
  if (block.type === 'table' && block.span === 'side') {
    return (
      <div className="blk blk-table side-table anim" style={style}>
        <DataTable
          columns={block.columns}
          rows={block.rows}
          caption={block.caption}
          source={block.source}
          highlightRows={block.highlightRows}
        />
      </div>
    );
  }

  switch (block.type) {
    case 'p':
      return <p className="blk blk-p anim" style={style}>{block.text}</p>;
    case 'bullets':
      return (
        <ul className="blk blk-bullets anim" style={style}>
          {block.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      );
    case 'stats':
      return (
        <div className="blk blk-stats anim" style={style}>
          {block.items.map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              {s.note && <div className="stat-note">{s.note}</div>}
            </div>
          ))}
        </div>
      );
    case 'callout':
      return (
        <div className={`blk blk-callout anim tone-${block.tone ?? 'note'}`} style={style}>
          {block.title && <div className="callout-title">{block.title}</div>}
          <div className="callout-text">{block.text}</div>
        </div>
      );
    case 'terms':
      return (
        <div className="blk blk-terms anim" style={style}>
          {block.items.map((t, i) => (
            <div key={i} className="term-card">
              <div className="term-name">{t.term}</div>
              <div className="term-def">{t.def}</div>
            </div>
          ))}
        </div>
      );
    case 'table':
      return (
        <div className="blk blk-table anim" style={style}>
          <DataTable
            columns={block.columns}
            rows={block.rows}
            caption={block.caption}
            source={block.source}
            highlightRows={block.highlightRows}
          />
        </div>
      );
    case 'steps':
      return (
        <ol className="blk blk-steps anim" style={style}>
          {block.items.map((s, i) => (
            <li key={i} className="step-item">
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <div className="step-title">{s.title}</div>
                <div className="step-text">{s.text}</div>
              </div>
            </li>
          ))}
        </ol>
      );
    case 'quote':
      return (
        <blockquote className="blk blk-quote anim" style={style}>
          <p>{block.text}</p>
          {block.cite && <cite>{block.cite}</cite>}
        </blockquote>
      );
    case 'formula':
      return (
        <div className="blk blk-formula anim" style={style}>
          <Formula tex={block.tex} />
          {block.caption && <div className="formula-caption">{block.caption}</div>}
        </div>
      );
    case 'quiz':
      return (
        <div className="blk blk-quiz anim" style={style}>
          <Quiz questions={block.questions} />
        </div>
      );
    case 'glossary':
      return (
        <div className="blk blk-glossary anim" style={style}>
          <Glossary terms={block.terms} />
        </div>
      );
    case 'contributors':
      return (
        <div className="blk blk-contributors anim" style={style}>
          <Contributors items={block.items} />
        </div>
      );
    case 'references':
      return (
        <div className="blk blk-references anim" style={style}>
          <References items={block.items} />
        </div>
      );
    default:
      return <div className="blk viz-missing anim" style={style}>Unknown block type</div>;
  }
}
