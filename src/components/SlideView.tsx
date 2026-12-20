import type { CSSProperties } from 'react';
import type { Block, Slide } from '../types';
import { BlockView } from './blocks/BlockView';
import { CoverArt } from './CoverArt';

function Header({ slide }: { slide: Slide }) {
  return (
    <header className="slide-head">
      {slide.kicker && (
        <div className="kicker">
          <span className="kicker-line" />
          {slide.kicker}
        </div>
      )}
      <h2 className="slide-title">{slide.title}</h2>
      {slide.lead && <p className="slide-lead">{slide.lead}</p>}
    </header>
  );
}

function Blocks({ blocks, start = 0 }: { blocks: Block[]; start?: number }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} index={i + start} />
      ))}
    </>
  );
}

export function SlideView({ slide, index }: { slide: Slide; index: number }) {
  const blocks = slide.blocks ?? [];
  const style = {
    ['--accent' as string]: `var(--sec-${slide.section})`,
  } as CSSProperties;

  if (slide.layout === 'cover') {
    return (
      <section
        className={`slide-section layout-cover section-${slide.section}`}
        data-section={slide.section}
        data-slide-id={slide.id}
        data-notes={slide.notes ?? ''}
      >
        <div className="slide cover-slide">
          <CoverArt />
          <div className="cover-vignette" />
          <div className="cover-inner">
            <div className="cover-top">
              <span className="kicker">
                <span className="kicker-line" />
                {slide.kicker ?? 'FINAL REPORT'}
              </span>
              <span className="cover-event">{slide.event}</span>
            </div>
            <div className="cover-main">
              <div className="cover-eyebrow">An interactive explainer for a first-time reader</div>
              <h1>{slide.title}</h1>
              {slide.subtitle && <p className="cover-sub">{slide.subtitle}</p>}
              {slide.lead && <p className="cover-lead">{slide.lead}</p>}
            </div>
            <div className="cover-foot">
              <div className="cover-byline">
                {(slide.byline ?? []).map((b) => (
                  <span key={b}>{b}</span>
                ))}
              </div>
              <div className="cover-hint">
                <kbd>←</kbd> <kbd>→</kbd> to begin · <kbd>G</kbd> contents
              </div>
            </div>
          </div>
          <div className="cover-index">{String(index + 1).padStart(2, '0')}</div>
        </div>
      </section>
    );
  }

  if (slide.layout === 'closing') {
    return (
      <section
        className={`slide-section layout-closing section-${slide.section}`}
        data-section={slide.section}
        data-slide-id={slide.id}
        data-notes={slide.notes ?? ''}
      >
        <div className="slide closing-slide">
          <CoverArt />
          <div className="cover-vignette" />
          <div className="cover-inner closing-inner">
            <div className="cover-top">
              <span className="kicker">
                <span className="kicker-line" />
                {slide.kicker ?? 'CLOSING'}
              </span>
            </div>
            <div className="cover-main">
              <h1 className="closing-title">{slide.title}</h1>
              {slide.subtitle && <p className="cover-sub">{slide.subtitle}</p>}
              {slide.lead && <p className="cover-lead">{slide.lead}</p>}
              {slide.links && (
                <div className="closing-links">
                  {slide.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                      {l.label} <span>↗</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="cover-foot">
              <div className="cover-byline">
                {(slide.byline ?? []).map((b) => (
                  <span key={b}>{b}</span>
                ))}
              </div>
              <div className="cover-hint">Interactive deck · React + reveal.js</div>
            </div>
          </div>
          <div className="cover-index">{String(index + 1).padStart(2, '0')}</div>
        </div>
      </section>
    );
  }

  if (slide.layout === 'split') {
    const side = blocks.filter((b) => b.span === 'side');
    const text = blocks.filter((b) => b.span !== 'side');
    return (
      <section
        className={`slide-section layout-split section-${slide.section}`}
        data-section={slide.section}
        data-slide-id={slide.id}
        data-notes={slide.notes ?? ''}
        style={style}
      >
        <div className="slide split-slide">
          <div className="split-left">
            <Header slide={slide} />
            <div className="slide-body">
              <Blocks blocks={text} />
            </div>
          </div>
          <div className="split-right">
            <Blocks blocks={side} />
          </div>
        </div>
        <div className="slide-index">{String(index + 1).padStart(2, '0')}</div>
      </section>
    );
  }

  const isStatement = slide.layout === 'statement';
  const isFull = slide.layout === 'full';

  return (
    <section
      className={`slide-section layout-${slide.layout} section-${slide.section}`}
      data-section={slide.section}
      data-slide-id={slide.id}
      data-notes={slide.notes ?? ''}
      style={style}
    >
      <div className={`slide standard-slide ${isStatement ? 'statement' : ''} ${isFull ? 'full' : ''}`}>
        <Header slide={slide} />
        <div className="slide-body">
          <Blocks blocks={blocks} />
        </div>
      </div>
      <div className="slide-index">{String(index + 1).padStart(2, '0')}</div>
    </section>
  );
}
