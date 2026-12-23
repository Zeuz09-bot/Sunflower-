import { useState } from 'react';
import { Heart } from 'lucide-react';
import type { BirthdayNote } from '../data/defaultMoments';

interface BirthdayNoteSectionProps {
  note: BirthdayNote;
}

export function BirthdayNoteSection({ note }: BirthdayNoteSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      id="message-section"
      className="w-full py-24 sm:py-32 px-5 sm:px-8 flex flex-col items-center"
    >
      {/* Champagne-gold hairline divider */}
      <div
        className="flex items-center justify-center gap-4 w-full max-w-xs mb-12"
        aria-hidden="true"
      >
        <span className="h-px flex-1 bg-gold/45" />
        <Heart className="w-3.5 h-3.5 text-gold fill-gold" />
        <span className="h-px flex-1 bg-gold/45" />
      </div>

      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs tracking-[0.2em] text-gold font-medium mb-3">
          A note for you
        </p>
        <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-normal text-ink leading-tight text-balance">
          Open when you’re ready
        </h2>
      </div>

      {/* Deep-burgundy velvet wax-seal envelope */}
      <div className="mt-10 w-full max-w-xl flex flex-col items-center">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="love-note-card"
          className="wax-seal-trigger wax-seal-envelope relative w-full rounded-xl px-8 py-12 sm:py-14 flex flex-col items-center justify-center text-center overflow-hidden border border-gold/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory cursor-pointer"
        >
          {/* Subtle SVG envelope flap hairlines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 220"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
          >
            <path
              d="M0,0 L300,126 L600,0"
              fill="none"
              stroke="rgba(200,164,100,0.45)"
              strokeWidth="1"
            />
            <path
              d="M0,220 L215,98 M600,220 L385,98"
              fill="none"
              stroke="rgba(200,164,100,0.22)"
              strokeWidth="1"
            />
          </svg>

          <p className="relative font-serif italic text-lg sm:text-xl tracking-wide text-ivory/90 mb-5">
            {isOpen ? 'Sealed with all my love' : 'You have a birthday letter'}
          </p>

          <span className="wax-seal-disc relative w-16 h-16 rounded-full flex items-center justify-center border border-gold/35">
            <Heart className="w-6 h-6 text-ivory/95 fill-ivory/90" />
          </span>

          <span className="relative mt-5 text-xs tracking-[0.2em] uppercase text-gold/95 font-medium">
            {isOpen ? 'Close note' : 'Open the note'}
          </span>
        </button>

        {/* Unfolded warm cream letter */}
        <div
          id="love-note-card"
          aria-hidden={!isOpen}
          className={`letter-collapse w-full mt-7 ${isOpen ? 'open' : ''}`}
        >
          <div className="letter-inner">
            <div className="relative bg-cream border border-gold/35 rounded-xl p-8 sm:p-12 shadow-[0_20px_50px_-22px_rgba(107,29,47,0.18)] text-center">
              <p className="text-xs tracking-[0.2em] text-gold font-medium mb-5">
                Today &amp; Always
              </p>

              <p
                data-testid="love-note-body"
                className="font-serif text-[clamp(1.55rem,2.6vw,2.15rem)] leading-[1.42] text-ink text-balance"
              >
                {note.body}
              </p>
              <p
                data-testid="love-note-signature"
                className="mt-6 font-serif italic text-xl text-burgundy"
              >
                {note.signature}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
