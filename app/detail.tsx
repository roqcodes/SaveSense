import { KineticPage } from '@/components/kinetic/KineticPage';
import { SaveDetailView } from '@/components/kinetic/SaveDetailView';
import { useKineticShell } from '@/contexts/kinetic-shell-context';
import { useSaves } from '@/contexts/saves-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { kineticShellStyle } from '@/lib/kinetic-theme';
import { ActivityIndicator, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    getSaveById,
    saves,
    handleToggleCalendar,
    handleToggleWatched,
    handleChangeCategory,
    handleDeleteSave,
  } = useSaves();
  const { showToast } = useKineticShell();

  const item = id ? getSaveById(id) : saves[0];

  if (!item) {
    return (
      <View className="flex-1 bg-charcoal items-center justify-center" style={kineticShellStyle}>
        <ActivityIndicator color="#F2EFE9" />
        <Text className="text-stone mt-3">Save not found</Text>
      </View>
    );
  }

  return (
    <KineticPage>
    <GestureHandlerRootView style={kineticShellStyle}>
      <SaveDetailView
        item={item}
        onBack={() => router.back()}
        onToggleCalendar={handleToggleCalendar}
        onToggleWatched={handleToggleWatched}
        onChangeCategory={(saveId, category) => {
          handleChangeCategory(saveId, category);
          showToast(`Moved to ${category}`);
        }}
        onDelete={(saveId) => {
          handleDeleteSave(saveId);
          showToast('Removed from stack');
        }}
      />
    </GestureHandlerRootView>
    </KineticPage>
  );
}