import AddLinkModal from '@/components/AddLinkModal';
import FloatingActionButton from '@/components/FloatingActionButton';
import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Tabs } from 'expo-router';
import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const [showAddLink, setShowAddLink] = useState(false);

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.light.tint,
          tabBarInactiveTintColor: Colors.light.tabIconDefault,
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabLabel,
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => <IconSymbol size={26} name="house.fill" color={color} />,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Saved',
            tabBarIcon: ({ color }) => <IconSymbol size={26} name="bookmark.fill" color={color} />,
          }}
        />
      </Tabs>

      {/* Center Floating "+" Button */}
      <View style={styles.fabWrapper} pointerEvents="box-none">
        <FloatingActionButton onPress={() => setShowAddLink(true)} />
      </View>

      {/* Add Link Modal */}
      <AddLinkModal
        visible={showAddLink}
        onClose={() => setShowAddLink(false)}
        onSuccess={() => setShowAddLink(false)}
      />
    </View>
  );
}

const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 88 : 64;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    height: TAB_BAR_HEIGHT,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    paddingTop: 8,
    // Subtle top shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  fabWrapper: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: Platform.OS === 'ios' ? 44 : 20,
  },
});
