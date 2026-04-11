import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import Modal from 'react-native-modal';
import { getPlatform, fetchTwitterMetadata, fetchRedditMetadata, fetchUrlMetadata } from '@/lib/scraper';
interface AddLinkModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface MetadataPreview {
  title: string;
  thumbnail: string;
  author: string;
  isCustom?: boolean;
}

export default function AddLinkModal({ visible, onClose, onSuccess }: AddLinkModalProps) {
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [fetchingMetadata, setFetchingMetadata] = useState(false);
  const [preview, setPreview] = useState<MetadataPreview | null>(null);
  const inputRef = useRef<TextInput>(null);

  // Auto-focus when modal opens
  useEffect(() => {
    if (visible) {
      setTimeout(() => inputRef.current?.focus(), 400);
    } else {
      setLink('');
      setError('');
      setPreview(null);
    }
  }, [visible]);

  // Reusable metadata fetcher
  const getMetadata = useCallback(async (targetUrl: string): Promise<MetadataPreview | null> => {
    const platform = getPlatform(targetUrl);

    try {
      if (platform === 'youtube') {
        const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`;
        const res = await fetch(oembedUrl);
        if (res.ok) {
          const data = await res.json();
          return {
            title: data.title,
            thumbnail: data.thumbnail_url,
            author: data.author_name,
            isCustom: true
          };
        }
      }

      if (platform === 'twitter') {
        const data = await fetchTwitterMetadata(targetUrl);
        if (data) {
          return {
            title: data.title,
            thumbnail: data.image,
            author: 'X (Twitter)',
            isCustom: true
          };
        }
      }

      if (platform === 'reddit') {
        const data = await fetchRedditMetadata(targetUrl);
        if (data) {
          return {
            title: data.title,
            thumbnail: data.image || '',
            author: data.author || data.subreddit,
            isCustom: true
          };
        }
      }

      // Generic Scraper
      const scraped = await fetchUrlMetadata(targetUrl);
      if (scraped && scraped.title !== 'Untitled Link') {
        return {
          title: scraped.title || '',
          thumbnail: scraped.image || '',
          author: scraped.siteName || new URL(targetUrl).hostname.replace('www.', ''),
          isCustom: true
        };
      }
    } catch (e) {
      console.log('[MetadataFetch] Error:', e);
    }
    return null;
  }, []);

  // Fetch metadata when link changes (Debounced)
  useEffect(() => {
    if (link.trim().length > 10 && link.startsWith('http')) {
      const fetchLogic = async () => {
        setFetchingMetadata(true);
        const data = await getMetadata(link);
        setPreview(data);
        setFetchingMetadata(false);
      };

      const timer = setTimeout(fetchLogic, 800);
      return () => clearTimeout(timer);
    } else {
      setPreview(null);
    }
  }, [link, getMetadata]);

  const handleAnalyze = async () => {
    const currentLink = link.trim();
    setError('');

    // Validate URL
    try {
      new URL(currentLink);
    } catch {
      setError('Please enter a valid URL');
      return;
    }

    setAnalyzing(true);
    try {
      // ── Last Minute Fetch if preview is missing ──
      let finalMetadata = preview;
      if (!finalMetadata && currentLink.startsWith('http')) {
        setFetchingMetadata(true);
        finalMetadata = await getMetadata(currentLink);
        setFetchingMetadata(false);
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Check for existing entry
      const { data: existing, error: existingError } = await supabase
        .from('shared_entries')
        .select('id')
        .eq('user_id', user.id)
        .eq('value', currentLink)
        .maybeSingle();

      if (existingError) throw existingError;

      if (existing) {
        setError('This link is already saved');
        return;
      }

      const { error: insertError } = await supabase.from('shared_entries').insert({
        user_id: user.id,
        value: currentLink,
        content_type: 'weburl',
        is_processed: false,
        metadata: {
          source: 'manual',
          title: finalMetadata?.title || '',
          image_url: finalMetadata?.thumbnail || '',
          author: finalMetadata?.author || '',
          isScraped: !!finalMetadata
        },
      });

      if (insertError) throw insertError;

      setLink('');
      setError('');
      onClose();
      onSuccess();
    } catch (err: any) {
      console.error('Manual link error:', err);
      setError(err?.message || 'Failed to analyze link');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClose = () => {
    if (!analyzing) onClose();
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={handleClose}
      onBackButtonPress={handleClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationInTiming={400}
      animationOutTiming={300}
      backdropOpacity={0.45}
      backdropTransitionInTiming={300}
      backdropTransitionOutTiming={200}
      style={styles.modal}
      useNativeDriverForBackdrop
      avoidKeyboard
    >
      <View style={styles.container}>
        {/* Drag handle */}
        <View style={styles.handle} />

        {/* Header row */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>Add Link</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={20} color="#9AA0A6" />
          </TouchableOpacity>
        </View>

        {/* URL Input */}
        <View style={[styles.inputWrapper, error ? styles.inputError : null]}>
          <Ionicons name="link-outline" size={18} color="#9AA0A6" style={styles.inputIcon} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Paste your link here..."
            placeholderTextColor="#B0B5BA"
            value={link}
            onChangeText={(t) => { setLink(t); setError(''); }}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            editable={!analyzing}
            returnKeyType="go"
            onSubmitEditing={handleAnalyze}
          />
        </View>

        {/* Preview Area */}
        {fetchingMetadata ? (
          <View style={styles.loadingPreview}>
            <ActivityIndicator size="small" color="#4285F4" />
            <Text style={styles.loadingText}>{analyzing ? "Finalizing details..." : "Fetching details..."}</Text>
          </View>
        ) : preview ? (
          <View style={styles.previewContainer}>
            {preview.thumbnail ? (
              <Image source={{ uri: preview.thumbnail }} style={styles.previewThumb} />
            ) : (
              <View style={[styles.previewThumb, styles.placeholderThumb]}>
                <Ionicons name="globe-outline" size={20} color="#9AA0A6" />
              </View>
            )}
            <View style={styles.previewInfo}>
              <Text style={styles.previewTitle} numberOfLines={1}>{preview.title}</Text>
              <Text style={styles.previewAuthor}>{preview.author}</Text>
            </View>
          </View>
        ) : null}

        {/* Error */}
        {error ? (
          <View style={styles.errorRow}>
            <Ionicons name="alert-circle" size={14} color="#D93025" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Analyze button */}
        <TouchableOpacity
          style={[
            styles.analyzeBtn,
            (!link.trim() || analyzing) && styles.analyzeBtnDisabled,
          ]}
          activeOpacity={0.75}
          onPress={handleAnalyze}
          disabled={analyzing || !link.trim()}
        >
          {analyzing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="save" size={18} color="#fff" />
              <Text style={styles.analyzeBtnText}>Save Link</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
    paddingHorizontal: 24,
    paddingBottom: 36,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 12,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F3F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F6F8',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#E8EAED',
    marginBottom: 12,
  },
  inputError: {
    borderColor: '#D93025',
    backgroundColor: '#FEF7F6',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1A1A2E',
    padding: 0,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
    marginLeft: 4,
    marginTop: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#D93025',
    fontWeight: '500',
  },
  loadingPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  loadingText: {
    fontSize: 13,
    color: '#9AA0A6',
    fontWeight: '500',
  },
  previewContainer: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F3F4',
  },
  previewThumb: {
    width: 60,
    height: 40,
    borderRadius: 6,
    backgroundColor: '#E8EAED',
  },
  placeholderThumb: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F3F4',
  },
  previewInfo: {
    flex: 1,
    marginLeft: 12,
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1A1A2E',
    lineHeight: 18,
    marginBottom: 2,
  },
  previewAuthor: {
    fontSize: 11,
    color: '#70757A',
  },
  analyzeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 12,
    gap: 8,
    shadowColor: '#4285F4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  analyzeBtnDisabled: {
    opacity: 0.55,
  },
  analyzeBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
