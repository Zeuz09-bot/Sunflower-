import { useState } from 'react';
import { Heart, Star } from 'lucide-react';
import { BIRTHDAY_CAKE_STAMP } from '../data/defaultMoments';

interface WishFinaleSectionProps {
  onMakeWish: (originX: number, originY: number) => void;
}

export function WishFinaleSection({ onMakeWish }: WishFinaleSectionProps) {
  const [wishRevealed, setWishRevealed] = useState(false);
  const [stampFailed, setStampFailed] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onMakeWish(rect.left + rect.width / 2, rect.top + rect.height / 2);
    setWishRevealed(true);
  };

  return (
    <section
      id="wish-section"
      className="w-full pt-12 pb-20 px-6 flex flex-col items-center text-center"
    >
      <div
        className="flex items-center justify-center gap-4 w-full max-w-[220px] mb-10"
        aria-hidden="true"
      >
        <span className="h-px flex-1 bg-gold/45" />
        <span className="w-1.5 h-1.5 rotate-45 bg-gold/75" />
        <span className="h-px flex-1 bg-gold/45" />
      </div>

      {/* Charming hand-drawn birthday cake stamp blended seamlessly onto ivory paper */}
      {!stampFailed && (
        <div className="mb-6 w-32 sm:w-36 aspect-square bg-ivory flex items-center justify-center overflow-hidden">
          <img
            src={BIRTHDAY_CAKE_STAMP}
            alt="Birthday cake illustration with five glowing candles"
            referrerPolicy="no-referrer"
            onError={() => setStampFailed(true)}
            className="w-full h-full object-cover object-center scale-[1.18] mix-blend-multiply select-none pointer-events-none"
          />
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        className="group relative inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-wine text-ivory text-xs uppercase tracking-[0.2em] font-medium shadow-[0_14px_30px_-10px_rgba(107,29,47,0.45)] hover:bg-burgundy hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine/50 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
      >
        <span>Make a Birthday Wish</span>
        <Star
          className="w-3.5 h-3.5 text-gold fill-gold transition-transform duration-200 group-hover:scale-125"
          aria-hidden="true"
        />
      </button>

      <p
        aria-live="polite"
        data-testid="wish-message"
        className={`mt-8 max-w-lg mx-auto font-serif italic text-2xl sm:text-[1.75rem] text-burgundy leading-relaxed transition-all duration-700 ${
          wishRevealed
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        “May this year bring you everything your heart asks for — and more. Happy birthday, love.”
      </p>

      <footer className="mt-20 pt-8 border-t border-gold/25 w-full max-w-sm flex items-center justify-center gap-2 text-xs tracking-[0.14em] text-ink/60">
        <span>Made with all my love, for you.</span>
        <Heart
          className="mini-heart w-3.5 h-3.5 text-burgundy fill-burgundy"
          aria-hidden="true"
        />
      </footer>
    </section>
  );
}
