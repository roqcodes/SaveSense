import { StyleSheet } from 'react-native';

/** Matches home header actions (`KineticHomeHeader`) */
export const HEADER_ACTION_SIZE = 44;
export const HEADER_ACTION_RADIUS = HEADER_ACTION_SIZE / 2;

export const headerColors = {
  charcoal: '#181817',
  charcoalSoft: '#242422',
  charcoalBorder: '#32322F',
  stone: '#F2EFE9',
  inkMuted: '#A6A49E',
  ink: '#181817',
};

export const headerChrome = StyleSheet.create({
  safeBar: {
    backgroundColor: headerColors.charcoal,
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: HEADER_ACTION_SIZE,
  },
  side: {
    width: HEADER_ACTION_SIZE,
    height: HEADER_ACTION_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  /** Back column — fixed width for balanced title */
  sideLeft: {
    width: HEADER_ACTION_SIZE,
    height: HEADER_ACTION_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  /** Category actions — search sits rightmost; optional accessory to its left */
  sideActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    minHeight: HEADER_ACTION_SIZE,
    minWidth: HEADER_ACTION_SIZE,
    flexShrink: 0,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    minWidth: 0,
  },
  iconRing: {
    width: HEADER_ACTION_SIZE,
    height: HEADER_ACTION_SIZE,
    borderRadius: HEADER_ACTION_RADIUS,
    backgroundColor: headerColors.charcoalSoft,
    borderWidth: 1,
    borderColor: headerColors.charcoalBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edgeLabel: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: headerColors.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 2.4,
  },
  centerTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 18,
    lineHeight: 22,
    color: headerColors.stone,
  },
  centerCount: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: headerColors.inkMuted,
    fontVariant: ['tabular-nums'],
    marginLeft: 8,
  },
  centerMeta: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: headerColors.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    textAlign: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    maxWidth: '100%',
  },
});