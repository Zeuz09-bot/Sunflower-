export interface MomentItem {
  id: number;
  src: string;
  caption: string;
  tag: string;
  rotation: number;
  objectPosition: string;
  tilt: string;
  isDefault?: boolean;
}

export interface BirthdayNote {
  body: string;
  signature: string;
}

export const BIRTHDAY_CAKE_STAMP =
  '/assets/aistudio/637a06f39354ce2ba0b4ee2617882fb1_d671aced.jpg';

export const DEFAULT_BIRTHDAY_NOTE: BirthdayNote = {
  body: 'Happy birthday, love. Every year with you is my favorite one yet.',
  signature: '— Always yours',
};

export const DEFAULT_MOMENTS: MomentItem[] = [
  {
    id: 1,
    src: '/assets/aistudio/IMG_20261223_001929_798_7a498af6.jpg',
    caption: 'Two drinks, one favorite smile',
    tag: 'Night Out',
    rotation: 0,
    objectPosition: 'center 26%',
    tilt: '-2deg',
    isDefault: true,
  },
  {
    id: 2,
    src: '/assets/aistudio/IMG_20261223_001830_096_2_8360d015.jpg',
    caption: 'My favorite view, every single time',
    tag: 'Pure Softness',
    rotation: 0,
    objectPosition: 'center 24%',
    tilt: '1.6deg',
    isDefault: true,
  },
  {
    id: 3,
    src: '/assets/aistudio/Screenshot_20261223_001522_Gallery_268cf47a.jpg',
    caption: 'Looking right into my heart',
    tag: 'Effortless',
    rotation: 0,
    objectPosition: 'center 30%',
    tilt: '-1.5deg',
    isDefault: true,
  },
  {
    id: 4,
    src: '/assets/aistudio/Screenshot_20261223_001135_Gallery_7086d7b3.jpg',
    caption: 'Sunshine in human form',
    tag: 'Pure Radiance',
    rotation: 0,
    objectPosition: 'center 22%',
    tilt: '1.9deg',
    isDefault: true,
  },
  {
    id: 5,
    src: '/assets/aistudio/Screenshot_20261223_001243_Gallery_34675a6a.jpg',
    caption: 'Never a dull moment with you',
    tag: 'My Favorite Laugh',
    rotation: -90,
    objectPosition: 'center center',
    tilt: '-1.7deg',
    isDefault: true,
  },
  {
    id: 6,
    src: '/assets/aistudio/Screenshot_20261223_001724_Gallery_9dc7c259.jpg',
    caption: 'Even the quiet days glow',
    tag: 'Candid Glow',
    rotation: 0,
    objectPosition: 'center 32%',
    tilt: '1.4deg',
    isDefault: true,
  },
];

export const CARD_TILTS: string[] = [
  '-2deg',
  '1.6deg',
  '-1.5deg',
  '1.9deg',
  '-1.7deg',
  '1.4deg',
];

export function cloneDefaultMoments(): MomentItem[] {
  return DEFAULT_MOMENTS.map((item) => ({ ...item }));
}
