import { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import type { MomentItem } from '../data/defaultMoments';
import {
  computeRotatedCoverStyle,
  isSidewaysRotation,
} from '../utils/imageMath';

interface PolaroidGallerySectionProps {
  moments: MomentItem[];
  onOpenLightbox: (id: number) => void;
}

interface PolaroidCardProps {
  item: MomentItem;
  onOpenLightbox: () => void;
}

function PolaroidCard({ item, onOpenLightbox }: PolaroidCardProps) {
  const apertureRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [apertureSize, setApertureSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setFailed(false);
  }, [item.src]);

  useEffect(() => {
    const el = apertureRef.current;
    if (!el) return;
    const measure = () => {
      setApertureSize({ width: el.clientWidth, height: el.clientHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const coverStyle = computeRotatedCoverStyle(
    apertureSize.width,
    apertureSize.height,
    naturalSize.width,
    naturalSize.height,
    item.rotation || 0,
  );

  const sideways = isSidewaysRotation(item.rotation || 0);

  return (
    <article
      data-testid="polaroid-card"
      data-moment-id={item.id}
      data-rotation={item.rotation || 0}
      style={{ transform: `rotate(${item.tilt || '0deg'})` }}
      className="polaroid-card group relative bg-cream p-3.5 sm:p-4 pb-6 rounded-[3px] border border-gold/25 flex flex-col"
    >
      <div
        ref={apertureRef}
        className="relative w-full aspect-[4/4.3] overflow-hidden rounded-[2px] bg-blush"
      >
        <button
          type="button"
          onClick={onOpenLightbox}
          aria-label={`Open photo: ${item.caption}`}
          className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine/50 focus-visible:ring-inset"
        >
          {!failed && (
            <img
              src={item.src}
              alt={item.caption}
              referrerPolicy="no-referrer"
              loading="lazy"
              onLoad={(e) => {
                const img = e.currentTarget;
                setNaturalSize({
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                });
              }}
              onError={() => setFailed(true)}
              style={{
                width:
                  typeof coverStyle.width === 'number'
                    ? `${coverStyle.width}px`
                    : coverStyle.width,
                height:
                  typeof coverStyle.height === 'number'
                    ? `${coverStyle.height}px`
                    : coverStyle.height,
                maxWidth: 'none',
                maxHeight: 'none',
                objectPosition: sideways
                  ? 'center center'
                  : item.objectPosition || 'center center',
                transform: coverStyle.transform,
              }}
              className="absolute top-1/2 left-1/2 object-cover transition-transform duration-300"
            />
          )}

          {failed && (
            <div className="absolute inset-0 bg-blush flex flex-col items-center justify-center p-5 text-center gap-2.5">
              <Heart
                className="w-8 h-8 text-rose/70"
                strokeWidth={1.3}
                aria-hidden="true"
              />
              <span className="text-xs tracking-[0.14em] text-wine/85 font-medium">
                {item.caption}
              </span>
            </div>
          )}
        </button>
      </div>

      {/* Caption & quiet unboxed label */}
      <div className="mt-4 text-center px-1 flex flex-col items-center gap-1">
        <p className="text-[11px] tracking-[0.18em] uppercase text-gold font-medium">
          {item.tag}
        </p>
        <p className="font-hand text-[1.6rem] leading-snug text-ink/90">
          {item.caption}
        </p>
      </div>
    </article>
  );
}

export function PolaroidGallerySection({
  moments,
  onOpenLightbox,
}: PolaroidGallerySectionProps) {
  return (
    <section
      id="gallery-section"
      className="w-full py-20 sm:py-28 px-5 sm:px-8 max-w-6xl mx-auto"
    >
      <div className="text-center max-w-xl mx-auto mb-12 sm:mb-14">
        <p className="text-xs tracking-[0.2em] text-gold font-medium mb-3">
          Our gallery
        </p>
        <h2 className="font-serif text-[clamp(2.2rem,3.8vw,3.2rem)] font-normal text-ink leading-tight text-balance">
          Moments of You
        </h2>
        <p className="mt-2.5 font-serif italic text-lg sm:text-xl text-burgundy/85">
          A little collection of my favorite view.
        </p>
      </div>

      <div
        data-testid="gallery-grid"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10"
      >
        {moments.map((item) => (
          <PolaroidCard
            key={item.id}
            item={item}
            onOpenLightbox={() => onOpenLightbox(item.id)}
          />
        ))}
      </div>
    </section>
  );
}
