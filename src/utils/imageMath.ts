export interface CoverDimensions {
  width: number | string;
  height: number | string;
  transform: string;
}

export function normalizeRotation(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function isSidewaysRotation(deg: number): boolean {
  const norm = normalizeRotation(deg);
  return norm === 90 || norm === 270;
}

/**
 * Calculates width/height/transform so a rotated image fills (covers) its aperture
 * without leaving empty triangles or clipping short edges.
 */
export function computeRotatedCoverStyle(
  apertureWidth: number,
  apertureHeight: number,
  naturalWidth: number,
  naturalHeight: number,
  rotationDeg: number,
): CoverDimensions {
  if (!isSidewaysRotation(rotationDeg)) {
    return {
      width: '100%',
      height: '100%',
      transform: `translate(-50%, -50%) rotate(${rotationDeg}deg)`,
    };
  }

  const aw = apertureWidth > 0 ? apertureWidth : 300;
  const ah = apertureHeight > 0 ? apertureHeight : 322;
  const nw = naturalWidth > 0 ? naturalWidth : 4;
  const nh = naturalHeight > 0 ? naturalHeight : 3;

  // After ±90° rotation, rendered width = H and rendered height = W.
  // Maintain W/H === nw/nh while ensuring H >= aw and W >= ah.
  let width = ah;
  let height = (width * nh) / nw;
  if (height < aw) {
    height = aw;
    width = (height * nw) / nh;
  }

  return {
    width,
    height,
    transform: `translate(-50%, -50%) rotate(${rotationDeg}deg)`,
  };
}

export function computeLightboxMaxBounds(
  stageWidth: number,
  stageHeight: number,
  rotationDeg: number,
  padding = 32,
): { maxWidth: number; maxHeight: number } {
  const usableW = Math.max(180, stageWidth - padding);
  const usableH = Math.max(180, stageHeight - padding);
  if (isSidewaysRotation(rotationDeg)) {
    return { maxWidth: usableH, maxHeight: usableW };
  }
  return { maxWidth: usableW, maxHeight: usableH };
}

export function stepGalleryIndex(
  currentIndex: number,
  delta: number,
  length: number,
): number {
  if (length <= 0) return 0;
  return (((currentIndex + delta) % length) + length) % length;
}

/**
 * Gently compresses an uploaded image file onto an offscreen canvas so
 * localStorage stays responsive across multiple uploads.
 */
export function compressImageFile(file: File, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image data'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
