import { KINETIC_CHARCOAL, KINETIC_STONE } from '@/lib/kinetic-theme';
import { StyleSheet } from 'react-native';
import { headerColors } from './kinetic-header-chrome';

export const segmentColors = {
  trackBg: headerColors.charcoalSoft,
  trackBorder: headerColors.charcoalBorder,
  pillStone: KINETIC_STONE,
  pillCharcoal: KINETIC_CHARCOAL,
  textActiveOnStone: headerColors.ink,
  textInactiveOnCharcoal: headerColors.inkMuted,
  textActiveOnCharcoal: KINETIC_STONE,
  textInactiveOnStone: '#5E5C56',
} as const;

/** To watch / Watched — charcoal track with sliding stone pill */
export const charcoalSegmentTrack = StyleSheet.create({
  track: {
    position: 'relative',
    flexDirection: 'row',
    padding: 4,
    borderRadius: 9999,
    backgroundColor: segmentColors.trackBg,
    borderWidth: 1,
    borderColor: segmentColors.trackBorder,
    width: '100%',
    overflow: 'hidden',
  },
  tabSlot: {
    flex: 1,
  },
  tab: {
    borderRadius: 9999,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  tabTextActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    color: segmentColors.textActiveOnStone,
    fontVariant: ['tabular-nums'],
  },
  tabTextInactive: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 16,
    color: segmentColors.textInactiveOnCharcoal,
    fontVariant: ['tabular-nums'],
  },
});

/** Format chips on stone sheet — stone idle chips, charcoal active pill */
export const stoneSheetChipRow = StyleSheet.create({
  chip: {
    position: 'relative',
    zIndex: 10,
    borderRadius: 9999,
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipIdle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  chipTextActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    color: segmentColors.textActiveOnCharcoal,
  },
  chipTextIdle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 16,
    color: segmentColors.textInactiveOnStone,
  },
});