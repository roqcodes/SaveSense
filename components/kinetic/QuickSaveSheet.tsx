import { useKineticShell } from '@/contexts/kinetic-shell-context';
import { useSaves } from '@/contexts/saves-context';
import * as Clipboard from 'expo-clipboard';
import { Check, Clipboard as ClipboardIcon, Link2, Sparkles, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { stoneSheetModalCapStyle } from '@/lib/kinetic-theme';
import { sheetSlideEntering, sheetSlideExiting } from '@/lib/motion';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

interface QuickSaveSheetProps {
  open: boolean;
  onClose: () => void;
}

export function QuickSaveSheet({ open, onClose }: QuickSaveSheetProps) {
  const { handleSaveUrl } = useSaves();
  const { showToast } = useKineticShell();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [urlInput, setUrlInput] = useState('');
  const [clipboardUrl, setClipboardUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justPasted, setJustPasted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setSubmitting(false);
    setJustPasted(false);
    Clipboard.getStringAsync()
      .then((text) => {
        const trimmed = text.trim();
        if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
          setClipboardUrl(trimmed);
        }
      })
      .catch(() => undefined);
  }, [open]);

  const handlePasteClipboard = () => {
    const url = clipboardUrl || urlInput;
    setUrlInput(url);
    setErrorMsg('');
    setJustPasted(true);
    setTimeout(() => setJustPasted(false), 1200);
  };

  const handleSubmit = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('Enter a link URL to save and organize.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const item = await handleSaveUrl(trimmed);
      setSubmitting(false);
      onClose();
      setUrlInput('');
      if (item) {
        showToast(`Saved to ${item.category}`);
        router.push({
          pathname: '/detail',
          params: { id: item.id },
        } as never);
      } else {
        showToast('Link captured. Analyse it from your stack.');
      }
    } catch {
      setSubmitting(false);
      setErrorMsg('Could not save that link. Check your connection and try again.');
    }
  };

  if (!open) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end"
      >
        <Pressable className="absolute inset-0 bg-charcoal/70" onPress={onClose} />
        <Animated.View
          entering={sheetSlideEntering}
          exiting={sheetSlideExiting}
          className="border border-stone-tint px-5 pt-3 pb-8"
          style={[stoneSheetModalCapStyle, { paddingBottom: Math.max(insets.bottom, 32) }]}
        >
          <View className="w-10 h-1 rounded-full bg-stone-tint self-center mb-4" />
          <View className="flex-row items-start justify-between gap-3 mb-5">
            <View className="flex-1">
              <Text className="text-xl font-semibold text-ink">Drop into stack</Text>
              <Text className="text-xs text-ink-secondary mt-0.5">
                Paste a link or share directly from any app.
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-11 h-11 rounded-full bg-stone-card border border-stone-tint items-center justify-center"
            >
              <X size={16} color="#181817" strokeWidth={2} />
            </Pressable>
          </View>

          <View className="rounded-[20px] bg-stone-card border border-stone-tint p-3.5 flex-row items-center justify-between gap-3 mb-5">
            <View className="flex-row items-center gap-3 flex-1 min-w-0">
              <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center">
                <ClipboardIcon size={16} color="#181817" strokeWidth={2} />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-xs font-semibold text-ink">Clipboard ready</Text>
                <Text className="font-mono text-xs text-ink-secondary" numberOfLines={1}>
                  {clipboardUrl || 'No URL in clipboard'}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={handlePasteClipboard}
              className="rounded-full bg-charcoal px-4 min-h-[40px] justify-center"
            >
              {justPasted ? (
                <View className="flex-row items-center gap-1">
                  <Check size={14} color="#F2EFE9" />
                  <Text className="text-xs font-semibold text-stone">Pasted</Text>
                </View>
              ) : (
                <Text className="text-xs font-semibold text-stone">Paste</Text>
              )}
            </Pressable>
          </View>

          <View className="flex-row items-center gap-2.5 rounded-2xl bg-stone-card border border-stone-tint px-4 py-3 mb-3">
            <Link2 size={16} color="#5E5C56" strokeWidth={2} />
            <TextInput
              value={urlInput}
              onChangeText={(t) => {
                setUrlInput(t);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="https://..."
              placeholderTextColor="#5E5C56"
              autoCapitalize="none"
              autoCorrect={false}
              className="flex-1 font-mono text-xs text-ink p-0"
            />
          </View>
          {errorMsg ? (
            <Animated.Text entering={FadeIn} className="text-xs font-medium text-terracotta px-1 mb-2">
              {errorMsg}
            </Animated.Text>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            className="w-full rounded-full bg-charcoal min-h-[48px] items-center justify-center flex-row gap-2 opacity-100 disabled:opacity-70"
          >
            <Sparkles size={16} color="#F2EFE9" strokeWidth={2} />
            <Text className="text-sm font-semibold text-stone">
              {submitting ? 'Saving & analysing…' : 'Save & analyse now'}
            </Text>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}