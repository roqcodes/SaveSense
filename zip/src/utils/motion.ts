import type { Transition, Variants } from 'motion/react';

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 480,
  damping: 34,
  mass: 0.8,
};

export const SPRING_FLUID: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 30,
  mass: 0.9,
};

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 240,
  damping: 26,
  mass: 1,
};

export const EASE_SETTLE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const PAGE_VARIANTS: Variants = {
  initial: (direction: number = 1) => ({
    opacity: 0,
    y: direction >= 0 ? 18 : -12,
    scale: 0.992,
  }),
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.28,
      ease: EASE_SETTLE,
    },
  },
  exit: (direction: number = 1) => ({
    opacity: 0,
    y: direction >= 0 ? -12 : 16,
    scale: 0.992,
    transition: {
      duration: 0.18,
      ease: [0.4, 0, 1, 1],
    },
  }),
};

export const SHEET_BACKDROP_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: 'easeIn' } },
};

export const BOTTOM_SHEET_VARIANTS: Variants = {
  initial: { opacity: 0, y: 56, scale: 0.97 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_FLUID,
  },
  exit: {
    opacity: 0,
    y: 44,
    scale: 0.97,
    transition: { duration: 0.18, ease: [0.4, 0, 1, 1] },
  },
};

export const MODAL_DIALOG_VARIANTS: Variants = {
  initial: { opacity: 0, y: 16, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_SNAPPY,
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.96,
    transition: { duration: 0.15, ease: 'easeIn' },
  },
};
