import type { ViewStyle } from 'react-native';

export const KINETIC_STONE = '#F2EFE9';
export const KINETIC_CHARCOAL = '#181817';

/** Root shell behind navigation — avoids stone flash in status bar during transitions */
export const kineticShellStyle: ViewStyle = {
  flex: 1,
  backgroundColor: KINETIC_CHARCOAL,
};

/** Fill behind scroll content so stone reaches the bottom edge */
export const stoneSurfaceStyle: ViewStyle = {
  flex: 1,
  backgroundColor: KINETIC_STONE,
};

export const stoneScrollContentStyle = {
  flexGrow: 1,
} as const;

/** Warm sheet below charcoal hero — curved top reads against dark shell */
export const STONE_SHEET_TOP_RADIUS = 28;

/** Fills remaining viewport below charcoal hero (home + scroll inside) */
export const stoneSheetShellStyle: ViewStyle = {
  flex: 1,
  width: '100%',
  minHeight: 0,
  backgroundColor: KINETIC_STONE,
  borderTopLeftRadius: STONE_SHEET_TOP_RADIUS,
  borderTopRightRadius: STONE_SHEET_TOP_RADIUS,
  overflow: 'hidden',
};

/** Expands stone block inside a scroll content container when needed */
export const stoneSheetGrowStyle: ViewStyle = {
  flexGrow: 1,
  width: '100%',
  backgroundColor: KINETIC_STONE,
  borderTopLeftRadius: STONE_SHEET_TOP_RADIUS,
  borderTopRightRadius: STONE_SHEET_TOP_RADIUS,
  overflow: 'hidden',
};

/** Bottom sheets / modals — top corners only (Quick Save, etc.) */
export const stoneSheetModalCapStyle: ViewStyle = {
  backgroundColor: KINETIC_STONE,
  borderTopLeftRadius: STONE_SHEET_TOP_RADIUS,
  borderTopRightRadius: STONE_SHEET_TOP_RADIUS,
  overflow: 'hidden',
};