import {
  Easing,
  FadeInDown,
  FadeInUp,
  FadeOut,
  FadeOutUp,
  LinearTransition,
  SlideInDown,
  SlideInUp,
  SlideOutDown,
  type WithSpringConfig,
  type WithTimingConfig,
} from 'react-native-reanimated';

export const SPRING_SNAPPY: WithSpringConfig = {
  stiffness: 480,
  damping: 34,
  mass: 0.8,
};

export const SPRING_FLUID: WithSpringConfig = {
  stiffness: 320,
  damping: 30,
  mass: 0.9,
};

export const SPRING_GENTLE: WithSpringConfig = {
  stiffness: 240,
  damping: 26,
  mass: 1,
};

export const EASE_SETTLE = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_EXIT = Easing.bezier(0.4, 0, 1, 1);

export const PAGE_ENTER_TIMING: WithTimingConfig = {
  duration: 280,
  easing: EASE_SETTLE,
};

export const PAGE_EXIT_TIMING: WithTimingConfig = {
  duration: 180,
  easing: EASE_EXIT,
};

export const pageEntering = FadeInDown.duration(280)
  .easing(EASE_SETTLE)
  .withInitialValues({
    opacity: 0,
    transform: [{ translateY: 18 }],
  });

export const pageExiting = FadeOutUp.duration(180).easing(EASE_EXIT);

export const sheetEntering = FadeInDown.duration(280)
  .easing(EASE_SETTLE)
  .withInitialValues({
    opacity: 0.94,
    transform: [{ translateY: 20 }],
  });

export const itemEntering = (index: number) =>
  FadeInDown.duration(220).delay(Math.min(index, 8) * 40).easing(EASE_SETTLE);

export const itemExiting = FadeOut.duration(160).easing(EASE_EXIT);

export const layoutSpring = LinearTransition.springify()
  .stiffness(SPRING_SNAPPY.stiffness ?? 480)
  .damping(SPRING_SNAPPY.damping ?? 34)
  .mass(SPRING_SNAPPY.mass ?? 0.8);

export const modalEntering = FadeInDown.duration(220)
  .easing(EASE_SETTLE)
  .withInitialValues({
    opacity: 0,
    transform: [{ translateY: 16 }],
  });

export const toastEntering = FadeInUp.duration(220)
  .easing(EASE_SETTLE)
  .withInitialValues({
    opacity: 0,
    transform: [{ translateY: -18 }],
  });

export const toastExiting = FadeOutUp.duration(180).easing(EASE_EXIT);

/** Bottom sheet: straight slide up / down (no spring) */
export const sheetSlideEntering = SlideInDown.duration(280).easing(EASE_SETTLE);
export const sheetSlideExiting = SlideOutDown.duration(180).easing(EASE_EXIT);

/** Floating dock: slide up into place (no spring) */
export const dockSlideEntering = SlideInUp.duration(280).easing(EASE_SETTLE);
export const dockSlideExiting = SlideOutDown.duration(180).easing(EASE_EXIT);