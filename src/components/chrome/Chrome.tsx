import { useEffect, useMemo, useState } from 'react';
import Reveal from 'reveal.js';
import { DECK } from '../../content';
import { SECTION_MAP, SECTIONS } from '../../types';

export function Chrome() {
  const [index, setIndex] = useState(0);
  const [total, setTotal] = useState(DECK.length);
  const [contents, setContents] = useState(false);
  const [help, setHelp] = useState(false);
  const [notes, setNotes] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const update = () => {
      const idx = Reveal.getIndices();
      setIndex(idx.h ?? 0);
      setTotal(Reveal.getTotalSlides());
      setReady(true);
    };
    Reveal.on('ready', update);
    Reveal.on('slidechanged', update);
    Reveal.on('resize', update);
    if (Reveal.isReady()) update();
    return () => {
      Reveal.off('ready', update);
      Reveal.off('slidechanged', update);
      Reveal.off('resize', update);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        el &&
        (el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.tagName === 'SELECT' ||
          el.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'Escape') {
        setContents(false);
        setHelp(false);
        setNotes(false);
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setContents((v) => !v);
        setHelp(false);
        setNotes(false);
      }
      if (e.key === '?') {
        e.preventDefault();
        setHelp((v) => !v);
        setContents(false);
        setNotes(false);
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNotes((v) => !v);
        setContents(false);
        setHelp(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const slide = DECK[Math.min(index, DECK.length - 1)];
  const sec = slide ? SECTION_MAP[slide.section] : null;
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

  const grouped = useMemo(() => {
    return SECTIONS.map((s) => {
      const items = DECK.map((sl, i) => ({ sl, i })).filter((x) => x.sl.section === s.id);
      return { section: s, items };
    }).filter((g) => g.items.length > 0);
  }, []);

  function go(i: number) {
    Reveal.slide(i, 0);
    setContents(false);
  }

  return (
    <>
      <div className="chrome-top">
        <div className="chrome-brand">
          <span className="chrome-mark">CASMI 2026</span>
          <span className="chrome-sep">/</span>
          <span className="chrome-section" style={{ color: sec?.accent }}>
            {sec ? `${sec.number} · ${sec.label}` : 'Opening'}
          </span>
        </div>
        <div className="chrome-right">
          <span className="chrome-count">
            {String(index + 1).padStart(2, '0')} <span>/ {String(total).padStart(2, '0')}</span>
          </span>
        </div>
      </div>

      <div className="chrome-progress" aria-hidden="true">
        <span style={{ width: `${progress}%`, background: sec?.accent ?? '#ffb454' }} />
      </div>

      <div className="chrome-bottom">
        <div className="chrome-hints">
          <span><kbd>←</kbd><kbd>→</kbd> navigate</span>
          <span className="chrome-hint-muted">click charts to explore</span>
        </div>
        <div className="chrome-actions">
          <button type="button" onClick={() => setContents(true)}>
            <kbd>G</kbd> contents
          </button>
          <button type="button" onClick={() => setNotes((v) => !v)}>
            <kbd>N</kbd> notes
          </button>
          <button type="button" onClick={() => setHelp(true)}>
            <kbd>?</kbd> help
          </button>
        </div>
      </div>

      {contents && (
        <div className="overlay" onClick={() => setContents(false)}>
          <aside className="panel contents-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <div>
                <div className="panel-kicker">Contents</div>
                <div className="panel-title">{total} slides · 8 sections</div>
              </div>
              <button type="button" className="panel-close" onClick={() => setContents(false)}>
                Close
              </button>
            </div>
            <div className="contents-scroll">
              {grouped.map((g) => (
                <div key={g.section.id} className="contents-group">
                  <div className="contents-section" style={{ color: g.section.accent }}>
                    {g.section.number} · {g.section.label}
                  </div>
                  {g.items.map(({ sl, i }) => (
                    <button
                      key={sl.id}
                      type="button"
                      className={`contents-item ${i === index ? 'active' : ''}`}
                      onClick={() => go(i)}
                    >
                      <span className="contents-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="contents-name">{sl.title}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {help && (
        <div className="overlay center" onClick={() => setHelp(false)}>
          <div className="panel help-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <div>
                <div className="panel-kicker">Keys</div>
                <div className="panel-title">How to move around</div>
              </div>
              <button type="button" className="panel-close" onClick={() => setHelp(false)}>
                Close
              </button>
            </div>
            <div className="help-grid">
              <div><kbd>←</kbd> <kbd>→</kbd> <span>previous / next slide</span></div>
              <div><kbd>Space</kbd> <span>next slide</span></div>
              <div><kbd>G</kbd> <span>open the contents</span></div>
              <div><kbd>N</kbd> <span>show speaker notes</span></div>
              <div><kbd>?</kbd> <span>this help</span></div>
              <div><kbd>Esc</kbd> <span>close a panel</span></div>
              <div><kbd>F</kbd> <span>fullscreen</span></div>
              <div><kbd>O</kbd> <span>overview of all slides</span></div>
            </div>
            <p className="help-note">
              The deck is built with React and reveal.js. Every chart is a live component: sliders,
              tabs and bond cuts change the picture on the slide. Speaker notes are available for
              most slides.
            </p>
          </div>
        </div>
      )}

      {notes && (
        <aside className="notes-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="panel-head">
            <div>
              <div className="panel-kicker">Speaker notes · slide {index + 1}</div>
              <div className="panel-title">{slide?.title}</div>
            </div>
            <button type="button" className="panel-close" onClick={() => setNotes(false)}>
              Close
            </button>
          </div>
          <p>{slide?.notes || 'No speaker notes on this slide. Everything needed is on the slide itself.'}</p>
        </aside>
      )}
    </>
  );
}
