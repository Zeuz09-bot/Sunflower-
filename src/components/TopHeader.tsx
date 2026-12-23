import { Feather } from 'lucide-react';

export type SectionId =
  | 'heart-section'
  | 'message-section'
  | 'gallery-section'
  | 'wish-section';

const NAV_ITEMS: Array<{ id: SectionId; label: string }> = [
  { id: 'heart-section', label: 'Heart' },
  { id: 'message-section', label: 'Note' },
  { id: 'gallery-section', label: 'Moments' },
  { id: 'wish-section', label: 'Wish' },
];

interface TopHeaderProps {
  activeSection: SectionId;
  petalsPaused: boolean;
  onTogglePetals: () => void;
}

export function TopHeader({
  activeSection,
  petalsPaused,
  onTogglePetals,
}: TopHeaderProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 h-14 bg-ivory/82 backdrop-blur-md border-b border-gold/20">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-6">
        <a
          href="#heart-section"
          className="font-serif text-xl sm:text-[1.35rem] font-medium tracking-tight text-wine whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine/40 rounded"
        >
          Happy Birthday
        </a>

        <nav
          aria-label="Section navigation"
          className="hidden sm:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`relative text-[13px] tracking-[0.06em] whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine/40 rounded ${
                  active
                    ? 'text-wine font-medium'
                    : 'text-ink/65 hover:text-wine'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-wine"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onTogglePetals}
            aria-label={petalsPaused ? 'Resume drifting petals' : 'Pause drifting petals'}
            aria-pressed={petalsPaused}
            title={petalsPaused ? 'Resume drifting petals' : 'Pause drifting petals'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full border border-gold/35 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine/40 ${
              petalsPaused
                ? 'bg-transparent text-ink/45 hover:text-wine hover:bg-blush/60'
                : 'bg-ivory/90 text-wine/85 hover:bg-blush'
            }`}
          >
            <Feather className="w-3.5 h-3.5" strokeWidth={1.7} />
          </button>
        </div>
      </div>
    </header>
  );
}
