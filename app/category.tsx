import { KineticPage } from '@/components/kinetic/KineticPage';
import { EventsView } from '@/components/kinetic/EventsView';
import { FoodView } from '@/components/kinetic/FoodView';
import { GeneralView } from '@/components/kinetic/GeneralView';
import { ProductsView } from '@/components/kinetic/ProductsView';
import { TravelView } from '@/components/kinetic/TravelView';
import { WatchlistView } from '@/components/kinetic/WatchlistView';
import { useKineticShell } from '@/contexts/kinetic-shell-context';
import { useSaves } from '@/contexts/saves-context';
import { paramToCategory } from '@/lib/category-route';
import { KINETIC_CHARCOAL, kineticShellStyle } from '@/lib/kinetic-theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function CategoryScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const category = paramToCategory(type);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { saves, handleToggleCalendar, handleToggleWatched, handleTogglePriceAlert, handleChangeCategory } =
    useSaves();
  const { showToast } = useKineticShell();

  const onBack = () => router.back();
  const onOpenDetail = (id: string) =>
    router.push({ pathname: '/detail', params: { id } } as never);

  if (!category) {
    return (
      <View
        className="flex-1 bg-charcoal items-center justify-center"
        style={{ paddingTop: insets.top, backgroundColor: KINETIC_CHARCOAL }}
      >
        <Text className="text-stone">Unknown category</Text>
      </View>
    );
  }

  return (
    <KineticPage>
    <GestureHandlerRootView style={kineticShellStyle}>
      {category === 'Events' && (
        <EventsView
          items={saves}
          onBack={onBack}
          onOpenDetail={onOpenDetail}
          onToggleCalendar={handleToggleCalendar}
        />
      )}
      {category === 'Food' && (
        <FoodView items={saves} onBack={onBack} onOpenDetail={onOpenDetail} />
      )}
      {category === 'Travel' && (
        <TravelView items={saves} onBack={onBack} onOpenDetail={onOpenDetail} />
      )}
      {category === 'Watchlist' && (
        <WatchlistView
          items={saves}
          onBack={onBack}
          onOpenDetail={onOpenDetail}
          onToggleWatched={handleToggleWatched}
        />
      )}
      {category === 'Products' && (
        <ProductsView
          items={saves}
          onBack={onBack}
          onOpenDetail={onOpenDetail}
          onTogglePriceAlert={(id) => {
            const next = handleTogglePriceAlert(id);
            showToast(next ? 'Saved to wishlist' : 'Removed from wishlist');
          }}
        />
      )}
      {category === 'General' && (
        <GeneralView
          items={saves}
          onBack={onBack}
          onOpenDetail={onOpenDetail}
          onChangeCategory={(id, cat) => {
            handleChangeCategory(id, cat);
            showToast(`Moved to ${cat}`);
          }}
        />
      )}
    </GestureHandlerRootView>
    </KineticPage>
  );
}