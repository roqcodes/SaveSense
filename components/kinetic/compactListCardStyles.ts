import { StyleSheet } from 'react-native';

/** Shared sizing for Upcoming strip + library saved rows */
export const COMPACT_LEADING_BADGE = 44;
export const COMPACT_LEADING_RADIUS = 12;
export const COMPACT_ARROW_SIZE = 40;

export const compactListCardStyles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E1D8',
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  leading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  leadingBadge: {
    width: COMPACT_LEADING_BADGE,
    height: COMPACT_LEADING_BADGE,
    borderRadius: COMPACT_LEADING_RADIUS,
    overflow: 'hidden',
    flexShrink: 0,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    lineHeight: 18,
    color: '#181817',
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: '#5E5C56',
    marginTop: 2,
  },
  arrowCircle: {
    width: COMPACT_ARROW_SIZE,
    height: COMPACT_ARROW_SIZE,
    borderRadius: COMPACT_ARROW_SIZE / 2,
    backgroundColor: '#F2EFE9',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});