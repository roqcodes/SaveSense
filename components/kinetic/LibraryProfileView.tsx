import { resolveKineticImage } from '@/lib/kinetic-images';
import { supabase } from '@/lib/supabase';
import { PendingLink, SaveItem, UserProfile } from '@/types/kinetic';
import { Image } from 'expo-image';
import {
  ArrowRight,
  Check,
  Download,
  Hourglass,
  Settings,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  kineticShellStyle,
  stoneScrollContentStyle,
  stoneSheetShellStyle,
  stoneSurfaceStyle,
} from '@/lib/kinetic-theme';
import { modalEntering, sheetEntering } from '@/lib/motion';
import Animated from 'react-native-reanimated';
import { PressableRotate } from './PressableRotate';
import { StaggerItem } from './StaggerItem';
import { PressableScale } from './PressableScale';
import { KineticEdgeLabelHeader } from './KineticScreenHeader';
import { headerChrome } from './kinetic-header-chrome';
import { SaveMediaThumb } from './SaveMediaThumb';
import { compactListCardStyles } from './compactListCardStyles';

export function LibraryProfileView({
  profile,
  saves,
  pendingLinks,
  onUpdateProfile,
  onOpenDetail,
  onDeleteSave,
  onAnalyseSinglePending,
}: {
  profile: UserProfile;
  saves: SaveItem[];
  pendingLinks: PendingLink[];
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenDetail: (id: string) => void;
  onDeleteSave: (id: string) => void;
  onAnalyseSinglePending: (id: string) => void | Promise<boolean>;
}) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const totalCount = saves.length + pendingLinks.length;
  const avatar = resolveKineticImage(profile.avatarUrl);

  const handleSaveProfile = () => {
    if (!nameDraft.trim()) return;
    onUpdateProfile({ ...profile, name: nameDraft.trim() });
    setEditingProfile(false);
  };

  const handleExportJson = () => {
    const data = JSON.stringify({ profile, saves, pendingLinks }, null, 2);
    void Share.share({ title: 'savesense-library.json', message: data });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticEdgeLabelHeader
        animateKey="library"
        label="Library"
        right={
          <PressableRotate degrees={30} onPress={() => setSettingsOpen(true)}>
            <View style={headerChrome.iconRing} accessibilityLabel="Settings" accessibilityRole="button">
              <Settings size={16} color="#F2EFE9" strokeWidth={2} />
            </View>
          </PressableRotate>
        }
      />
      <View className="flex-1 min-h-0">
      <View className="bg-charcoal w-full shrink-0">
      <View className="max-w-[430px] w-full self-center px-5 pt-2 pb-6 gap-5">
        <View className="flex-row items-center gap-4">
          {avatar ? (
            <Image
              source={avatar}
              style={{ width: 64, height: 64, borderRadius: 32, borderWidth: 1, borderColor: '#32322F' }}
              contentFit="cover"
            />
          ) : (
            <View className="w-16 h-16 rounded-full bg-charcoal-soft" />
          )}
          {editingProfile ? (
            <View className="flex-1 gap-2">
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                className="rounded-lg bg-charcoal-soft border border-charcoal-border px-2.5 py-1.5 text-sm text-stone"
              />
              <Text className="font-mono text-xs text-ink-muted px-1">{profile.email}</Text>
              <View className="flex-row items-center gap-2">
                <PressableScale
                  scaleTo={0.95}
                  onPress={handleSaveProfile}
                  className="flex-row items-center gap-1 rounded-full bg-stone px-3 py-1"
                >
                  <Check size={12} color="#181817" />
                  <Text className="text-xs font-semibold text-ink">Save</Text>
                </PressableScale>
                <Pressable
                  onPress={() => {
                    setNameDraft(profile.name);
                    setEditingProfile(false);
                  }}
                >
                  <Text className="text-xs text-ink-muted px-2 py-1">Cancel</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View className="flex-1 min-w-0">
              <Text className="text-xl font-semibold text-stone" numberOfLines={1}>
                {profile.name}
              </Text>
              <Text className="font-mono text-xs text-ink-muted" numberOfLines={1}>
                {profile.email}
              </Text>
              <View className="flex-row items-center gap-3 mt-2">
                <Pressable
                  onPress={() => {
                    setNameDraft(profile.name);
                    setEditingProfile(true);
                  }}
                >
                  <Text className="text-xs font-semibold text-stone underline">Edit profile</Text>
                </Pressable>
                <Text className="text-charcoal-border">·</Text>
                <Pressable onPress={() => void handleSignOut()}>
                  <Text className="text-xs font-medium text-ink-muted">Sign out</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <View className="flex-row rounded-2xl bg-charcoal-soft border border-charcoal-border py-3">
          {[
            { label: 'Analyzed', value: saves.length },
            { label: 'Pending', value: pendingLinks.length },
            { label: 'Total', value: totalCount },
          ].map((stat, i) => (
            <View
              key={stat.label}
              className={`flex-1 items-center ${i < 2 ? 'border-r border-charcoal-border' : ''}`}
            >
              <Text className="text-lg font-semibold text-stone">
                {String(stat.value).padStart(2, '0')}
              </Text>
              <Text className="font-mono text-xs text-ink-muted uppercase">{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>
      </View>

      <Animated.View entering={sheetEntering} style={stoneSheetShellStyle}>
        <ScrollView
          className="flex-1 pb-28"
          style={stoneSurfaceStyle}
          contentContainerStyle={stoneScrollContentStyle}
          showsVerticalScrollIndicator={false}
        >
          <View className="max-w-[430px] w-full self-center px-5 pt-5 gap-3" style={{ gap: 12 }}>
            <View className="flex-row items-baseline justify-between">
              <Text className="text-base font-semibold text-ink">Saved collection</Text>
              <Text className="font-mono text-xs text-ink-secondary">Tap to open</Text>
            </View>

            {pendingLinks.map((pending) => (
              <View key={pending.id} style={compactListCardStyles.card}>
                <View style={compactListCardStyles.leading}>
                  <View
                    style={[
                      compactListCardStyles.leadingBadge,
                      { backgroundColor: '#F8E3DC', alignItems: 'center', justifyContent: 'center' },
                    ]}
                  >
                    <Hourglass size={16} color="#9A2F10" />
                  </View>
                  <View style={compactListCardStyles.copy}>
                    <Text style={compactListCardStyles.title} numberOfLines={1}>
                      {pending.displayUrl}
                    </Text>
                    <Text style={compactListCardStyles.subtitle} numberOfLines={1}>
                      {pending.capturedAt} · {pending.captureSource}
                    </Text>
                  </View>
                </View>
                <PressableScale
                  scaleTo={0.92}
                  onPress={() => onAnalyseSinglePending(pending.id)}
                  className="rounded-lg bg-terracotta-soft px-2.5 py-1.5 shrink-0"
                >
                  <Text className="font-mono text-xs font-medium text-terracotta">Sort now</Text>
                </PressableScale>
              </View>
            ))}

            {saves.map((item, idx) => (
              <StaggerItem key={item.id} index={idx}>
                <View style={[compactListCardStyles.card, { justifyContent: 'space-between' }]}>
                  <PressableScale
                    scaleTo={0.985}
                    onPress={() => onOpenDetail(item.id)}
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      minWidth: 0,
                    }}
                    accessibilityLabel={`Open ${item.title}`}
                  >
                    <View style={compactListCardStyles.leading}>
                      <View style={[compactListCardStyles.leadingBadge, { borderWidth: 1, borderColor: '#E6E1D8' }]}>
                        <SaveMediaThumb
                          imageUrl={item.imageUrl}
                          alt={item.imageAlt || item.title}
                          title={item.title}
                          category={item.category}
                          sourceDomain={item.sourceDomain}
                          className="w-full h-full"
                          compact
                        />
                      </View>
                      <View style={compactListCardStyles.copy}>
                        <Text style={compactListCardStyles.title} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text style={compactListCardStyles.subtitle} numberOfLines={1}>
                          {item.category} · {item.relativeTime}
                        </Text>
                      </View>
                    </View>
                    <View style={compactListCardStyles.arrowCircle}>
                      <ArrowRight size={16} color="#181817" strokeWidth={2} />
                    </View>
                  </PressableScale>
                  <PressableScale
                    scaleTo={0.88}
                    onPress={() => onDeleteSave(item.id)}
                    className="w-9 h-9 rounded-full items-center justify-center shrink-0"
                    accessibilityLabel={`Delete ${item.title}`}
                  >
                    <Trash2 size={16} color="#5E5C56" />
                  </PressableScale>
                </View>
              </StaggerItem>
            ))}

            <View className="flex-row items-center justify-center gap-3 pt-6">
              <Pressable onPress={() => setLegalModal('privacy')}>
                <Text className="font-mono text-xs text-ink-secondary">Privacy Policy</Text>
              </Pressable>
              <Text className="text-stone-tint">·</Text>
              <Pressable onPress={() => setLegalModal('terms')}>
                <Text className="font-mono text-xs text-ink-secondary">Terms of Service</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
      </View>

      <Modal visible={settingsOpen} transparent animationType="fade" onRequestClose={() => setSettingsOpen(false)}>
        <Pressable className="flex-1 bg-charcoal/70 items-center justify-center p-4" onPress={() => setSettingsOpen(false)}>
          <Animated.View entering={modalEntering} className="w-full max-w-sm">
          <Pressable className="w-full rounded-[24px] bg-stone border border-stone-tint p-5 gap-4" onPress={(e) => e.stopPropagation()}>
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-semibold text-ink">Library preferences</Text>
              <PressableScale
                scaleTo={0.9}
                onPress={() => setSettingsOpen(false)}
                className="w-9 h-9 rounded-full bg-stone-card border border-stone-tint items-center justify-center"
              >
                <X size={16} color="#181817" />
              </PressableScale>
            </View>
            <PressableScale
              scaleTo={0.98}
              onPress={() => {
                handleExportJson();
                setSettingsOpen(false);
              }}
              className="w-full rounded-2xl bg-stone-card border border-stone-tint px-4 py-3 flex-row items-center justify-between"
            >
              <Text className="text-xs font-semibold text-ink">Export library JSON</Text>
              <Download size={16} color="#5E5C56" />
            </PressableScale>
          </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>

      <Modal visible={legalModal !== null} transparent animationType="fade" onRequestClose={() => setLegalModal(null)}>
        <Pressable className="flex-1 bg-charcoal/70 items-center justify-center p-4" onPress={() => setLegalModal(null)}>
          <Animated.View entering={modalEntering} className="w-full max-w-md">
          <Pressable className="w-full rounded-[24px] bg-stone border border-stone-tint p-5 gap-3" onPress={(e) => e.stopPropagation()}>
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-semibold text-ink">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              </Text>
              <PressableScale
                scaleTo={0.9}
                onPress={() => setLegalModal(null)}
                className="w-9 h-9 rounded-full bg-stone-card border border-stone-tint items-center justify-center"
              >
                <X size={16} color="#181817" />
              </PressableScale>
            </View>
            <Text className="text-xs text-ink-secondary leading-relaxed">
              {legalModal === 'privacy'
                ? 'SaveSense stores your saved links and analysis in your signed-in account. We do not sell this data or send it to ad networks.'
                : 'SaveSense is a personal curation workspace. You retain ownership of saved links, calendar exports, and library JSON backups.'}
            </Text>
          </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}