import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MomentItem } from '../data/defaultMoments';
import { computeLightboxMaxBounds, stepGalleryIndex } from '../utils/imageMath';

interface PhotoLightboxProps {
  moments: MomentItem[];
  activeIndex: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function PhotoLightbox({
  moments,
  activeIndex,
  onChangeIndex,
  onClose,
}: PhotoLightboxProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 560, height: 520 });
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  const isOpen = activeIndex !== null && moments[activeIndex] !== undefined;
  const item = isOpen ? moments[activeIndex] : null;

  useEffect(() => {
    setImgFailed(false);
    setNaturalSize({ width: 0, height: 0 });
  }, [item?.src]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const measure = () => {
      setStageSize({
        width: Math.min(window.innerWidth * 0.84, 720),
        height: Math.min(window.innerHeight * 0.68, 600),
      });
    };
    measure();
    window.addEventListener('resize', measure);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && moments.length > 1 && activeIndex !== null) {
        onChangeIndex(stepGalleryIndex(activeIndex, -1, moments.length));
      } else if (e.key === 'ArrowRight' && moments.length > 1 && activeIndex !== null) {
        onChangeIndex(stepGalleryIndex(activeIndex, 1, moments.length));
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('resize', measure);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, activeIndex, moments.length, onChangeIndex, onClose]);

  if (!isOpen || !item || activeIndex === null) {
    return null;
  }

  const rotation = item.rotation || 0;
  const bounds = computeLightboxMaxBounds(
    stageSize.width,
    stageSize.height,
    rotation,
    24,
  );
  const sideways = Math.abs(((rotation % 360) + 360) % 360) === 90 || Math.abs(((rotation % 360) + 360) % 360) === 270;

  // Compute exact unrotated img dimensions & displayed bounding box so the Polaroid mat hugs tightly
  let imgW: number | undefined;
  let imgH: number | undefined;
  let frameW: number | undefined;
  let frameH: number | undefined;
  if (naturalSize.width > 0 && naturalSize.height > 0) {
    const scale = Math.min(
      bounds.maxWidth / naturalSize.width,
      bounds.maxHeight / naturalSize.height,
      1,
    );
    imgW = Math.round(naturalSize.width * scale);
    imgH = Math.round(naturalSize.height * scale);
    const pad = 28;
    frameW = (sideways ? imgH : imgW) + pad;
    frameH = (sideways ? imgW : imgH) + pad;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo lightbox: ${item.caption}`}
      data-testid="photo-lightbox"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 backdrop-blur-md p-4 sm:p-8"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute top-5 right-5 w-10 h-10 rounded-full bg-ivory/15 hover:bg-ivory/25 text-ivory flex items-center justify-center transition-colors z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70"
      >
        <X className="w-5 h-5" strokeWidth={1.8} />
      </button>

      {moments.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              onChangeIndex(stepGalleryIndex(activeIndex, -1, moments.length))
            }
            aria-label="Previous photo"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-ivory/15 hover:bg-ivory/25 text-ivory flex items-center justify-center transition-colors z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeIndex(stepGalleryIndex(activeIndex, 1, moments.length))
            }
            aria-label="Next photo"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-ivory/15 hover:bg-ivory/25 text-ivory flex items-center justify-center transition-colors z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/70"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </>
      )}

      <div className="max-w-4xl w-full flex flex-col items-center pointer-events-none">
        <div
          ref={stageRef}
          style={
            frameW && frameH
              ? { width: `${frameW}px`, height: `${frameH}px` }
              : { width: 'min(84vw, 460px)', height: 'min(62vh, 460px)' }
          }
          className="pointer-events-auto relative bg-cream p-3.5 rounded-[4px] shadow-2xl flex items-center justify-center overflow-hidden"
        >
          {!imgFailed ? (
            <img
              src={item.src}
              alt={item.caption}
              referrerPolicy="no-referrer"
              onLoad={(e) => {
                setNaturalSize({
                  width: e.currentTarget.naturalWidth,
                  height: e.currentTarget.naturalHeight,
                });
              }}
              onError={() => setImgFailed(true)}
              style={{
                width: imgW ? `${imgW}px` : undefined,
                height: imgH ? `${imgH}px` : undefined,
                maxWidth: imgW ? 'none' : `${bounds.maxWidth}px`,
                maxHeight: imgH ? 'none' : `${bounds.maxHeight}px`,
                transform: `rotate(${rotation}deg)`,
              }}
              className="object-contain rounded-[2px] shrink-0"
            />
          ) : (
            <div className="absolute inset-4 rounded-sm bg-blush border border-gold/30 flex flex-col items-center justify-center text-center p-6 text-wine">
              <p className="font-serif italic text-xl">{item.caption}</p>
            </div>
          )}
        </div>

        <div className="mt-5 text-center text-ivory space-y-1">
          <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
            {item.tag}
          </p>
          <p className="font-hand text-2xl sm:text-3xl text-ivory tracking-wide">
            {item.caption}
          </p>
          <p
            data-testid="lightbox-counter"
            className="text-xs tracking-[0.2em] text-ivory/65 tabular-nums pt-1"
          >
            {activeIndex + 1} / {moments.length}
          </p>
        </div>
      </div>
    </div>
  );
}
