import test from 'node:test';
import assert from 'node:assert/strict';
import {
  boxesOverlap,
  isInsideHeart,
  packWordHeart,
} from './heartLayout';
import {
  computeLightboxMaxBounds,
  computeRotatedCoverStyle,
  isSidewaysRotation,
  normalizeRotation,
  stepGalleryIndex,
} from './imageMath';

test('isInsideHeart accepts heart interior and rejects far corners', () => {
  assert.equal(isInsideHeart(0, 0), true);
  assert.equal(isInsideHeart(0.5, 0.4), true);
  assert.equal(isInsideHeart(-0.5, 0.4), true);
  assert.equal(isInsideHeart(0, -0.8), true);

  assert.equal(isInsideHeart(1.4, 1.4), false);
  assert.equal(isInsideHeart(-1.4, -1.4), false);
  assert.equal(isInsideHeart(0, 1.2), false);
});

test('packWordHeart places centerpiece and zero overlapping boxes', () => {
  const words = packWordHeart(620, 574);
  assert.ok(words.length >= 20, `Expected at least 20 words, got ${words.length}`);
  assert.equal(words[0].text, 'I love you');
  assert.equal(words[0].lang, 'English');

  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < words.length; j++) {
      assert.equal(
        boxesOverlap(words[i], words[j], 0, 0),
        false,
        `Words "${words[i].text}" and "${words[j].text}" should not overlap`,
      );
    }
  }
});

test('packWordHeart handles mobile widths and ignores tiny containers', () => {
  assert.deepEqual(packWordHeart(20, 20), []);
  const mobileWords = packWordHeart(340, 314);
  assert.ok(mobileWords.length >= 12);
  assert.equal(mobileWords[0].text, 'I love you');
});

test('rotation helpers normalize negative angles and swap sideways cover bounds', () => {
  assert.equal(normalizeRotation(-90), 270);
  assert.equal(normalizeRotation(450), 90);
  assert.equal(isSidewaysRotation(-90), true);
  assert.equal(isSidewaysRotation(90), true);
  assert.equal(isSidewaysRotation(0), false);
  assert.equal(isSidewaysRotation(180), false);

  // Aperture 300x320, portrait raw image 720x1280 rotated -90°
  const dims = computeRotatedCoverStyle(300, 320, 720, 1280, -90);
  assert.equal(typeof dims.width, 'number');
  assert.equal(typeof dims.height, 'number');
  // Rendered width is height, rendered height is width
  assert.ok((dims.height as number) >= 300);
  assert.ok((dims.width as number) >= 320);
  assert.ok(dims.transform.includes('rotate(-90deg)'));
});

test('lightbox bounds swap when sideways and stepGalleryIndex wraps cleanly', () => {
  const normal = computeLightboxMaxBounds(560, 480, 0, 32);
  assert.deepEqual(normal, { maxWidth: 528, maxHeight: 448 });

  const rotated = computeLightboxMaxBounds(560, 480, -90, 32);
  assert.deepEqual(rotated, { maxWidth: 448, maxHeight: 528 });

  assert.equal(stepGalleryIndex(0, -1, 6), 5);
  assert.equal(stepGalleryIndex(5, 1, 6), 0);
  assert.equal(stepGalleryIndex(2, 1, 6), 3);
  assert.equal(stepGalleryIndex(0, 1, 0), 0);
});
