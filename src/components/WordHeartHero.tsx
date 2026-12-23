import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { packWordHeart, type PlacedHeartWord } from '../utils/heartLayout';

export function WordHeartHero() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const measureCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const [words, setWords] = useState<PlacedHeartWord[]>([]);
  const [activeWord, setActiveWord] = useState<PlacedHeartWord | null>(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    measureCtxRef.current = canvas.getContext('2d');

    const computeLayout = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width < 50 || rect.height < 50) return;

      const ctx = measureCtxRef.current;
      const nextWords = packWordHeart(
        rect.width,
        rect.height,
        (text, size, weight, italic) => {
          if (!ctx) return text.length * size * 0.48;
          ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px "Cormorant Garamond", Georgia, serif`;
          return ctx.measureText(text).width;
        },
      );
      setWords(nextWords);
    };

    computeLayout();

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) computeLayout();
      });
    }

    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(computeLayout, 140);
    };
    window.addEventListener('resize', onResize);

    const clearOnDocClick = () => setActiveWord(null);
    document.addEventListener('click', clearOnDocClick);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('click', clearOnDocClick);
    };
  }, []);

  return (
    <section
      id="heart-section"
      className="min-h-screen w-full flex flex-col items-center justify-center px-4 sm:px-8 pt-16 pb-8"
    >
      <p className="font-sans text-xs tracking-[0.2em] text-rose font-medium mb-2 text-center">
        For my favorite person
      </p>

      <div className="relative w-full max-w-[540px] aspect-[1.1/1] flex items-center justify-center mx-auto">
        <div
          ref={containerRef}
          data-testid="word-heart"
          data-word-count={words.length}
          aria-label="A heart made of I love you in many languages"
          className="heart-pulse relative w-full h-full"
        >
          {words.map((word) => {
            const isActive = activeWord?.id === word.id;
            return (
              <button
                key={word.id}
                type="button"
                aria-label={`${word.text} — ${word.lang}`}
                onMouseEnter={() => setActiveWord(word)}
                onFocus={() => setActiveWord(word)}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveWord(word);
                }}
                style={{
                  left: `${word.leftPct}%`,
                  top: `${word.topPct}%`,
                  fontSize: `${word.size}px`,
                  fontWeight: word.weight,
                  fontStyle: word.italic ? 'italic' : 'normal',
                  color: word.color,
                  animation: `subtleShimmer ${word.shimmerDuration}s ease-in-out ${word.shimmerDelay}s infinite`,
                }}
                className={`heart-word bg-transparent border-0 p-0 cursor-pointer ${
                  isActive ? 'is-active' : ''
                }`}
              >
                {word.text}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet unboxed language readout */}
      <div
        aria-live="polite"
        data-testid="heart-readout"
        className="min-h-[1.85rem] mt-1 sm:mt-2 flex items-center justify-center text-center"
      >
        {activeWord ? (
          <p className="text-sm sm:text-[15px] text-wine transition-opacity duration-200">
            <span className="font-medium tracking-[0.04em]">
              {activeWord.lang}
            </span>
            <span className="text-gold mx-2.5" aria-hidden="true">
              ·
            </span>
            <span className="font-serif italic text-lg text-burgundy">
              {activeWord.text}
            </span>
          </p>
        ) : (
          <p className="font-serif italic text-base sm:text-lg text-burgundy/80">
            Hover or tap any phrase to see its language
          </p>
        )}
      </div>

      <h1 className="mt-2.5 font-serif text-[clamp(1.6rem,2.4vw,2.15rem)] font-normal text-ink text-center max-w-xl leading-snug text-balance">
        Happy birthday, love.{' '}
        <span className="italic text-burgundy">
          Every year with you is my favorite one yet.
        </span>
      </h1>

      <a
        href="#message-section"
        className="mt-5 group inline-flex flex-col items-center gap-1 text-xs tracking-[0.18em] text-wine/70 hover:text-wine transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine/40 rounded px-2 py-1"
      >
        <span>Scroll down</span>
        <ArrowDown
          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-y-1"
          strokeWidth={1.6}
        />
      </a>
    </section>
  );
}
