import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_BIRTHDAY_NOTE, DEFAULT_MOMENTS } from './data/defaultMoments';
import { AmbientPetalsCanvas } from './components/AmbientPetalsCanvas';
import { WishBurstCanvas, type BurstOrigin } from './components/WishBurstCanvas';
import { TopHeader, type SectionId } from './components/TopHeader';
import { WordHeartHero } from './components/WordHeartHero';
import { BirthdayNoteSection } from './components/BirthdayNoteSection';
import { PolaroidGallerySection } from './components/PolaroidGallerySection';
import { PhotoLightbox } from './components/PhotoLightbox';
import { WishFinaleSection } from './components/WishFinaleSection';

const SECTION_IDS: SectionId[] = [
  'heart-section',
  'message-section',
  'gallery-section',
  'wish-section',
];

export default function App() {
  const [petalsPaused, setPetalsPaused] = useState(false);
  const [activeSection, setActiveSection] =
    useState<SectionId>('heart-section');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [burst, setBurst] = useState<BurstOrigin | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number>(0);
  const burstSeqRef = useRef<number>(0);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(toastTimerRef.current);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id as SectionId;
            if (SECTION_IDS.includes(id)) {
              setActiveSection(id);
            }
          }
        }
      },
      { threshold: 0.35 },
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleTogglePetals = () => {
    setPetalsPaused((prev) => {
      const next = !prev;
      notify(next ? 'Petals paused' : 'Petals drifting');
      return next;
    });
  };

  const handleOpenLightbox = useCallback((id: number) => {
    const idx = DEFAULT_MOMENTS.findIndex((m) => m.id === id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  }, []);

  const handleMakeWish = useCallback((x: number, y: number) => {
    burstSeqRef.current += 1;
    setBurst({ id: burstSeqRef.current, x, y });
  }, []);

  return (
    <div className="relative min-h-screen bg-ivory text-ink selection:bg-rose/20 selection:text-wine">
      <AmbientPetalsCanvas paused={petalsPaused} />
      <WishBurstCanvas burst={burst} />

      <TopHeader
        activeSection={activeSection}
        petalsPaused={petalsPaused}
        onTogglePetals={handleTogglePetals}
      />

      <main className="relative z-10">
        <WordHeartHero />

        <BirthdayNoteSection note={DEFAULT_BIRTHDAY_NOTE} />

        <PolaroidGallerySection
          moments={DEFAULT_MOMENTS}
          onOpenLightbox={handleOpenLightbox}
        />

        <WishFinaleSection onMakeWish={handleMakeWish} />
      </main>

      <PhotoLightbox
        moments={DEFAULT_MOMENTS}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />

      {/* Quiet toast banner */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-wine text-ivory text-xs tracking-wide shadow-lg pointer-events-none transition-all duration-300 ${
          toastMessage
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2'
        }`}
      >
        {toastMessage ?? ''}
      </div>
    </div>
  );
}
