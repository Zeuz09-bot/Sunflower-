import { HEART_PALETTE, LOVE_PHRASES, type LovePhrase } from '../data/lovePhrases';

export interface PlacedHeartWord {
  id: string;
  cx: number;
  cy: number;
  leftPct: number;
  topPct: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  text: string;
  lang: string;
  size: number;
  weight: number;
  italic: boolean;
  color: string;
  shimmerDuration: number;
  shimmerDelay: number;
}

export type MeasureTextFn = (
  text: string,
  size: number,
  weight: number,
  italic: boolean,
) => number;

export function isInsideHeart(nx: number, ny: number): boolean {
  const a = nx * nx + ny * ny - 1;
  return a * a * a - nx * nx * ny * ny * ny <= 0;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function boxesOverlap(
  a: Box,
  b: Box,
  padX = 4,
  padY = 2,
): boolean {
  return (
    a.left - padX < b.right &&
    a.right + padX > b.left &&
    a.top - padY < b.bottom &&
    a.bottom + padY > b.top
  );
}

export function estimateTextWidth(text: string, size: number): number {
  return text.length * size * 0.48;
}

export function packWordHeart(
  width: number,
  height: number,
  measureWidth: MeasureTextFn = (text, size) => estimateTextWidth(text, size),
  phrases: LovePhrase[] = LOVE_PHRASES,
  palette: string[] = HEART_PALETTE,
): PlacedHeartWord[] {
  if (width < 50 || height < 50 || phrases.length === 0) {
    return [];
  }

  const placed: PlacedHeartWord[] = [];
  const scaleX = width * 0.425;
  const scaleY = height * 0.42;
  const centerX = width * 0.5;
  const centerY = height * 0.48;

  const fitsHeart = (cx: number, cy: number, w: number, h: number): boolean => {
    const halfW = w * 0.47;
    const halfH = h * 0.42;
    const samplePoints: Array<[number, number]> = [
      [cx - halfW, cy - halfH],
      [cx + halfW, cy - halfH],
      [cx - halfW, cy + halfH],
      [cx + halfW, cy + halfH],
      [cx, cy],
    ];
    for (const [px, py] of samplePoints) {
      const nx = (px - centerX) / scaleX;
      const ny = -(py - centerY) / scaleY;
      if (!isInsideHeart(nx, ny)) {
        return false;
      }
    }
    return true;
  };

  const overlapsAny = (box: Box, padX: number, padY: number): boolean => {
    for (let i = 0; i < placed.length; i++) {
      if (boxesOverlap(box, placed[i], padX, padY)) {
        return true;
      }
    }
    return false;
  };

  const isMobile = width < 440;
  const fontBase = isMobile ? width / 380 : width / 560;

  // Centerpiece phrase
  const centerPhrase = phrases[0];
  const centerSize = Math.round((isMobile ? 28 : 44) * fontBase);
  const centerWidth = measureWidth(centerPhrase.text, centerSize, 600, true);
  const centerHeight = centerSize * 1.05;

  placed.push({
    id: `hw-0`,
    cx: centerX,
    cy: centerY,
    leftPct: (centerX / width) * 100,
    topPct: (centerY / height) * 100,
    left: centerX - centerWidth / 2,
    right: centerX + centerWidth / 2,
    top: centerY - centerHeight / 2,
    bottom: centerY + centerHeight / 2,
    text: centerPhrase.text,
    lang: centerPhrase.lang,
    size: centerSize,
    weight: 600,
    italic: true,
    color: '#6B1D2F',
    shimmerDuration: 3.5,
    shimmerDelay: 0,
  });

  const fontTiers = isMobile
    ? [16, 13.5, 11.5, 10, 8.8]
    : [23, 18.5, 15.5, 13, 11, 9.5, 8.6];
  const padX = isMobile ? 2.5 : 4;
  const padY = isMobile ? 1.5 : 2;

  let phraseIdx = 1;
  for (let t = 0; t < fontTiers.length; t++) {
    const size = fontTiers[t];
    const stepY = Math.max(size * 0.96, 8);
    const stepX = Math.max(size * 1.15, 10);

    for (let py = height * 0.06; py <= height * 0.96; py += stepY) {
      const rowOffset = (Math.floor(py / stepY) % 2) * (stepX * 0.5);
      for (let px = width * 0.04 + rowOffset; px <= width * 0.96; px += stepX) {
        const nx = (px - centerX) / scaleX;
        const ny = -(py - centerY) / scaleY;
        if (!isInsideHeart(nx, ny)) {
          continue;
        }

        const item = phrases[phraseIdx % phrases.length];
        const italic = (phraseIdx + t) % 2 === 0;
        const weight = t <= 1 ? 600 : t <= 3 ? 500 : 400;
        const tw = measureWidth(item.text, size, weight, italic);
        const th = size * 0.95;
        const box: Box = {
          left: px - tw / 2,
          right: px + tw / 2,
          top: py - th / 2,
          bottom: py + th / 2,
        };

        if (fitsHeart(px, py, tw, th) && !overlapsAny(box, padX, padY)) {
          const idx = placed.length;
          placed.push({
            id: `hw-${idx}`,
            cx: px,
            cy: py,
            leftPct: (px / width) * 100,
            topPct: (py / height) * 100,
            ...box,
            text: item.text,
            lang: item.lang,
            size,
            weight,
            italic,
            color: palette[(phraseIdx * 3 + t) % palette.length],
            shimmerDuration: 3.5 + (idx % 5) * 0.6,
            shimmerDelay: (idx % 7) * 0.3,
          });
          phraseIdx++;
        }
      }
    }
  }

  return placed;
}
