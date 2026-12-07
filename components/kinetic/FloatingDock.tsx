import { dockSlideEntering, dockSlideExiting } from '@/lib/motion';
import { Layers, Plus, User } from 'lucide-react-native';
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { SlidingPill, slidingPillColors, useSlidingPill } from './SlidingPill';

export type DockRoute = 'stack' | 'library';

interface FloatingDockProps {
  activeRoute: DockRoute;
  onNavigate: (route: DockRoute) => void;
  onOpenQuickSave: () => void;
}

const DOCK_MAX_WIDTH = 350;
/** Match horizontal inset (`px-5`) for even floating margins */
const DOCK_GUTTER = 20;
/** zip `w-11 h-11` */
const CENTER_SIZE = 44;
const DOCK_ICON = 16;
const DOCK_PLUS = 20;
const DOCK_LABEL = 12;
const TAB_GAP = 6;
const TAB_PAD_H = 16;
const TAB_MIN_H = 44;

const colors = {
  stone: '#F2EFE9',
  inkMuted: '#A6A49E',
  charcoal: '#181817',
  charcoalSoft: '#242422',
  charcoalBorder: '#32322F',
  ink: '#181817',
};

const dock = StyleSheet.create({
  shell: {
    position: 'relative',
    width: '100%',
    maxWidth: DOCK_MAX_WIDTH,
    alignSelf: 'center',
    borderRadius: 9999,
    backgroundColor: colors.charcoal,
    borderWidth: 1,
    borderColor: colors.charcoalBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 6,
    overflow: 'visible',
  },
  tab: {
    borderRadius: 9999,
    zIndex: 10,
    flexShrink: 0,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: TAB_PAD_H,
    minHeight: TAB_MIN_H,
  },
  tabLabel: {
    marginLeft: TAB_GAP,
    fontSize: DOCK_LABEL,
    lineHeight: 16,
    flexShrink: 0,
  },
  tabLabelActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: colors.stone,
  },
  tabLabelInactive: {
    fontFamily: 'PlusJakartaSans_500Medium',
    color: colors.inkMuted,
  },
  centerWrap: {
    zIndex: 30,
    flexShrink: 0,
    ...Platform.select({
      android: { elevation: 8 },
      default: {},
    }),
  },
  center: {
    width: CENTER_SIZE,
    height: CENTER_SIZE,
    borderRadius: CENTER_SIZE / 2,
    backgroundColor: colors.stone,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const dockShadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 18,
  },
  android: {
    elevation: 12,
  },
  default: {},
});

const centerShadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  android: {
    elevation: 2,
  },
  default: {},
});

function DockTab({
  label,
  active,
  onPress,
  onLayout,
  accessibilityLabel,
  children,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  onLayout: (e: Parameters<NonNullable<React.ComponentProps<typeof PressableScale>['onLayout']>>[0]) => void;
  accessibilityLabel: string;
  children: React.ReactNode;
}) {
  return (
    <PressableScale
      scaleTo={0.94}
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={accessibilityLabel}
      style={dock.tab}
    >
      <View style={dock.tabRow} onLayout={onLayout}>
        {children}
        <Text
          style={[dock.tabLabel, active ? dock.tabLabelActive : dock.tabLabelInactive]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

export function FloatingDock({ activeRoute, onNavigate, onOpenQuickSave }: FloatingDockProps) {
  const isStack = activeRoute === 'stack';
  const isLibrary = activeRoute === 'library';

  const { register, pillStyle } = useSlidingPill(isLibrary ? 'library' : 'stack');

  const stackIconColor = isStack ? colors.stone : colors.inkMuted;
  const libraryIconColor = isLibrary ? colors.stone : colors.inkMuted;

  return (
    <Animated.View
      entering={dockSlideEntering}
      exiting={dockSlideExiting}
      pointerEvents="box-none"
      className="absolute left-0 right-0 z-40"
      style={{
        paddingHorizontal: DOCK_GUTTER,
        bottom: DOCK_GUTTER,
      }}
    >
      <View style={[dock.shell, dockShadow]}>
        <SlidingPill color={slidingPillColors.charcoalSoft} style={pillStyle} />

        <DockTab
          label="Stack"
          active={isStack}
          onPress={() => onNavigate('stack')}
          onLayout={register('stack')}
          accessibilityLabel="Stack"
        >
          <Layers size={DOCK_ICON} color={stackIconColor} strokeWidth={2} />
        </DockTab>

        <View style={dock.centerWrap} pointerEvents="box-none">
          <PressableScale
            scaleTo={0.91}
            onPress={onOpenQuickSave}
            accessibilityRole="button"
            accessibilityLabel="Drop into stack"
          >
            <View style={[dock.center, centerShadow]}>
              <Plus size={DOCK_PLUS} color={colors.ink} strokeWidth={2.25} />
            </View>
          </PressableScale>
        </View>

        <DockTab
          label="Library"
          active={isLibrary}
          onPress={() => onNavigate('library')}
          onLayout={register('library')}
          accessibilityLabel="Library"
        >
          <User size={DOCK_ICON} color={libraryIconColor} strokeWidth={2} />
        </DockTab>
      </View>
    </Animated.View>
  );
}