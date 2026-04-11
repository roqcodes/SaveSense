import shareTask from '@/lib/shareTask';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Clipboard from 'expo-clipboard';
import { ClipboardPasteButton } from 'expo-clipboard';
import { Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeOut, LinearTransition, SlideInDown, SlideOutDown, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';


import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [hasClipboardText, setHasClipboardText] = useState(false);

  useEffect(() => {
    if (modalVisible) {
      (async () => {
        try {
          // Check for clipboard contents without reading it to prevent iOS paste banners
          const hasText = await Clipboard.hasStringAsync();
          setHasClipboardText(hasText);
        } catch (e) {
          console.log(e);
        }
      })();
    } else {
      setHasClipboardText(false);
    }
  }, [modalVisible]);

  const handleFabClick = async () => {
    if (modalVisible) {
      if (urlInput.trim() === '' && hasClipboardText) {
        // Safely fetch on user interaction
        const text = await Clipboard.getStringAsync();
        setUrlInput(text);
      } else if (urlInput.trim()) {
        setIsSaving(true);
        await shareTask({ text: urlInput.trim() });
        setIsSaving(false);
        setUrlInput('');
        setHasClipboardText(false);
        setModalVisible(false);
      }
    } else {
      setModalVisible(true);
    }
  };

  const isPasteMode = modalVisible && urlInput.trim() === '' && hasClipboardText && Platform.OS === 'ios';
  const isSaveMode = modalVisible && urlInput.trim() !== '';
  const isExpanded = isPasteMode || isSaveMode;
  
  const animatedFabStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(isExpanded ? 135 : 60, { duration: 200 })
    };
  });

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.light.tint,
          tabBarInactiveTintColor: Colors.light.tabIconDefault,
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarStyle: {
            position: 'absolute',
            elevation: 0,
            borderTopWidth: 1,
            borderTopColor: 'rgba(0,0,0,0.06)',
          },
          tabBarBackground: () => (
            <BlurView tint="light" intensity={80} style={StyleSheet.absoluteFill} />
          ),
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.fill" color={color} />,
          }}
        />
      </Tabs>

      {/* Slide-up Drawer / Overlay */}
      {modalVisible && (
        <Animated.View style={[StyleSheet.absoluteFill, { zIndex: 90 }]} entering={FadeIn} exiting={FadeOut}>
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
              <Animated.View entering={SlideInDown} exiting={SlideOutDown} style={styles.modalContent}>
                <View style={styles.modalDragHandle} />
                <Text style={styles.modalTitle}>Save a Link</Text>
                <TextInput
                  style={styles.urlInput}
                  placeholder="Paste your URL here..."
                  placeholderTextColor="#9AA0A6"
                  value={urlInput}
                  onChangeText={setUrlInput}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </Animated.View>
            </KeyboardAvoidingView>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Centered FAB */}
      <View style={styles.fabWrapper} pointerEvents={modalVisible ? 'box-none' : 'auto'}>
        <Animated.View 
          style={[
            styles.fabContainer,
            animatedFabStyle
          ]}
        >
          {/* Permanent Background Gradient */}
          <LinearGradient
            colors={['#FF4D30', '#FF9500']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          
          {isPasteMode ? (
            <ClipboardPasteButton
              onPress={(data: any) => {
                if (data.text) {
                  setUrlInput(data.text);
                }
              }}
              style={{ flex: 1, width: '100%', height: 60 }}
              backgroundColor="#FF4D30"
              foregroundColor="#FFFFFF"
              displayMode="iconAndLabel"
              cornerStyle="capsule"
            />
          ) : (
            <TouchableOpacity 
              style={styles.fab} 
              onPress={handleFabClick} 
              activeOpacity={0.8} 
              disabled={isSaving}
            >
              <View style={styles.fabContent}>
                {isSaving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons 
                      name={!modalVisible ? "add" : (urlInput.trim() === '' && hasClipboardText ? "clipboard-outline" : "checkmark")} 
                      size={isExpanded ? 24 : 34} 
                      color="#FFFFFF" 
                    />
                    {isSaveMode && (
                      <Text style={styles.fabLabel}>Save</Text>
                    )}
                  </>
                )}
              </View>
            </TouchableOpacity>
          )}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fabWrapper: {
    position: 'absolute',
    bottom: 30, // Hovering above the tab bar
    alignSelf: 'center',
    zIndex: 1000,
  },
  fabContainer: {
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#FF4D30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  fab: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  fabLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    width: '100%',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 110, // padding to clear FAB
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  modalDragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 16,
    textAlign: 'center',
  },
  urlInput: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A2E',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
});
