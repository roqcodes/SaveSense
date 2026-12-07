import { resolveKineticImage } from '@/lib/kinetic-images';
import { UserProfile } from '@/types/kinetic';
import { Image } from 'expo-image';
import { Plus, Search } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableScale } from './PressableScale';

/** Matches zip `w-11 h-11` — identical chrome for search + profile */
const ACTION_SIZE = 44;
const ACTION_RADIUS = ACTION_SIZE / 2;

const actionChrome = StyleSheet.create({
  ring: {
    width: ACTION_SIZE,
    height: ACTION_SIZE,
    borderRadius: ACTION_RADIUS,
    backgroundColor: '#242422',
    borderWidth: 1,
    borderColor: '#32322F',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: ACTION_SIZE,
    height: ACTION_SIZE,
    borderRadius: ACTION_RADIUS,
  },
});

function HeaderCircleAction({
  onPress,
  label,
  children,
}: {
  onPress: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <PressableScale
      scaleTo={0.92}
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={actionChrome.ring}>{children}</View>
    </PressableScale>
  );
}

interface KineticHomeHeaderProps {
  profile: UserProfile;
  isTablet: boolean;
  contentClassName: string;
  onOpenSearch: () => void;
  onOpenLibrary: () => void;
  onOpenQuickSave?: () => void;
}

export function KineticHomeHeader({
  profile,
  isTablet,
  contentClassName,
  onOpenSearch,
  onOpenLibrary,
  onOpenQuickSave,
}: KineticHomeHeaderProps) {
  const insets = useSafeAreaInsets();
  const firstName = profile.name.split(' ')[0] || 'there';
  const avatar = resolveKineticImage(profile.avatarUrl);

  return (
    <View
      className="bg-charcoal"
      style={{ paddingTop: insets.top }}
      accessibilityRole="header"
    >
      <View className={`w-full self-center ${contentClassName}`}>
        <View className="flex-row items-center justify-between gap-3 py-2.5">
          <View className="flex-row items-center gap-2 min-w-0">
            <View
              className="w-2.5 h-2.5 rounded-[3px] bg-terracotta shrink-0"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            />
            <Text
              className="font-mono text-xs uppercase text-ink-muted"
              style={{ letterSpacing: 2.8 }}
              numberOfLines={1}
            >
              SaveSense
            </Text>
          </View>

          <View className="flex-row items-center gap-2.5 shrink-0">
            {isTablet && onOpenQuickSave ? (
              <PressableScale
                scaleTo={0.96}
                onPress={onOpenQuickSave}
                accessibilityRole="button"
                accessibilityLabel="Quick save"
                className="rounded-full bg-stone px-4 min-h-[40px] flex-row items-center gap-1.5 mr-0.5"
              >
                <Plus size={14} color="#181817" strokeWidth={2.25} />
                <Text className="text-xs font-semibold text-ink">Quick save</Text>
              </PressableScale>
            ) : null}

            <HeaderCircleAction onPress={onOpenSearch} label="Search saves">
              <Search size={16} color="#F2EFE9" strokeWidth={2} />
            </HeaderCircleAction>

            <HeaderCircleAction onPress={onOpenLibrary} label={`${profile.name} library`}>
              {avatar ? (
                <Image source={avatar} style={actionChrome.avatar} contentFit="cover" />
              ) : (
                <Text className="font-mono text-sm font-semibold text-stone">
                  {firstName.charAt(0).toUpperCase()}
                </Text>
              )}
            </HeaderCircleAction>
          </View>
        </View>
      </View>
    </View>
  );
}