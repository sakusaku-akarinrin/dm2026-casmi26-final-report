import { useEffect } from 'react';
import Reveal from 'reveal.js';
import { DECK, IS_SAMPLE } from './content';
import { SlideView } from './components/SlideView';
import { Chrome } from './components/chrome/Chrome';

export default function App() {
  useEffect(() => {
    Reveal.initialize({
      width: 1600,
      height: 900,
      margin: 0.02,
      minScale: 0.2,
      maxScale: 2,
      center: false,
      hash: true,
      controls: false,
      progress: false,
      slideNumber: false,
      help: false,
      overview: true,
      touch: true,
      transition: 'fade',
      transitionSpeed: 'fast',
      backgroundTransition: 'fade',
      pdfMaxPagesPerSlide: 1,
      pdfSeparateFragments: false,
      autoAnimateDuration: 0.35,
    }).then(() => {
      document.body.classList.add('deck-ready');
      (window as unknown as { __reveal?: typeof Reveal }).__reveal = Reveal;
    });
  }, []);

  return (
    <>
      <div className="reveal">
        <div className="slides">
          {DECK.map((s, i) => (
            <SlideView key={`${s.id}-${i}`} slide={s} index={i} />
          ))}
        </div>
      </div>
      <Chrome />
      {IS_SAMPLE && <div className="sample-banner">Sample mode: content parts are not loaded yet.</div>}
    </>
  );
}
