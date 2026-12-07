import { SaveItem } from '@/types/kinetic';
import { Bell, Check, SlidersHorizontal } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  kineticShellStyle,
  stoneScrollContentStyle,
  stoneSheetShellStyle,
  stoneSurfaceStyle,
} from '@/lib/kinetic-theme';
import { sheetEntering } from '@/lib/motion';
import Animated from 'react-native-reanimated';
import { StaggerItem } from './StaggerItem';
import { CategoryHeaderRight, formatCategoryMeta, KineticCenterMetaHeader } from './KineticScreenHeader';
import { headerChrome } from './kinetic-header-chrome';
import { PressableScale } from './PressableScale';
import { SaveMediaThumb } from './SaveMediaThumb';

type SortMode = 'default' | 'price-desc' | 'price-asc';

function formatCurrency(amount?: number) {
  if (amount === undefined) return '—';
  return `$${amount.toLocaleString('en-US')}`;
}

export function ProductsView({
  items,
  onBack,
  onOpenDetail,
  onTogglePriceAlert,
}: {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
  onTogglePriceAlert: (id: string) => void;
}) {
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('default');

  const productItems = useMemo(() => items.filter((i) => i.category === 'Products'), [items]);
  const totalTracked = useMemo(
    () => productItems.reduce((sum, i) => sum + (i.price || 0), 0),
    [productItems]
  );

  const visibleProducts = useMemo(() => {
    const base = wishlistOnly
      ? productItems.filter((i) => i.priceAlert)
      : [...productItems];
    if (sortMode === 'price-desc') base.sort((a, b) => (b.price || 0) - (a.price || 0));
    if (sortMode === 'price-asc') base.sort((a, b) => (a.price || 0) - (b.price || 0));
    return base;
  }, [productItems, wishlistOnly, sortMode]);

  const featuredProduct =
    visibleProducts.find((i) => i.imageUrl) || visibleProducts[0];
  const ledgerProducts = visibleProducts.filter((i) => i.id !== featuredProduct?.id);

  const cycleSort = () => {
    setSortMode((prev) =>
      prev === 'default' ? 'price-desc' : prev === 'price-desc' ? 'price-asc' : 'default'
    );
  };

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticCenterMetaHeader
        animateKey={`products-${productItems.length}-${sortMode}`}
        onBack={onBack}
        meta={formatCategoryMeta('Products', productItems.length)}
        right={
          <CategoryHeaderRight
            categoryScope="Products"
            accessory={
              <PressableScale scaleTo={0.92} onPress={cycleSort} accessibilityLabel="Sort products">
                <View
                  style={[
                    headerChrome.iconRing,
                    sortMode !== 'default' && { backgroundColor: '#F2EFE9', borderColor: '#F2EFE9' },
                  ]}
                >
                  <SlidersHorizontal
                    size={16}
                    color={sortMode !== 'default' ? '#181817' : '#F2EFE9'}
                  />
                </View>
              </PressableScale>
            }
          />
        }
      />
      <View className="flex-1 min-h-0">
      <View className="bg-charcoal w-full shrink-0">
      <View className="max-w-[430px] w-full self-center px-5 pt-2 pb-6 gap-5">
        <View className="flex-row items-end justify-between gap-3">
          <View className="flex-1 min-w-0">
            <Text className="text-2xl font-semibold text-stone leading-tight">Objects & Gear</Text>
            <Text className="text-xs text-ink-muted mt-1">
              {productItems.length} saved {productItems.length === 1 ? 'item' : 'items'} ·{' '}
              {formatCurrency(totalTracked)} tracked
              {sortMode !== 'default'
                ? ` · ${sortMode === 'price-desc' ? 'High to low' : 'Low to high'}`
                : ''}
            </Text>
          </View>
          <PressableScale
            scaleTo={0.94}
            onPress={() => setWishlistOnly((p) => !p)}
            className={`rounded-full px-3.5 min-h-[34px] justify-center border ${
              wishlistOnly ? 'bg-stone border-stone' : 'bg-charcoal-soft border-charcoal-border'
            }`}
          >
            <Text className={`text-xs font-mono ${wishlistOnly ? 'text-ink font-semibold' : 'text-stone'}`}>
              Wishlist
            </Text>
          </PressableScale>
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
          <View className="max-w-[430px] w-full self-center px-5 pt-5 gap-3.5">
            {visibleProducts.length === 0 ? (
              <View className="rounded-[20px] bg-stone-card border border-stone-tint p-8 items-center">
                <Text className="text-sm font-semibold text-ink">
                  {wishlistOnly ? 'Nothing on your wishlist yet' : 'No products saved'}
                </Text>
                <Text className="text-xs text-ink-secondary mt-1 text-center">
                  {wishlistOnly
                    ? 'Mark items with the bell to keep them on your wishlist.'
                    : 'Paste a product link to start tracking objects and gear.'}
                </Text>
              </View>
            ) : (
              <>
                {featuredProduct && (
                  <View className="rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden">
                    <Pressable onPress={() => onOpenDetail(featuredProduct.id)}>
                      <View className="h-52 overflow-hidden">
                        <SaveMediaThumb
                          imageUrl={featuredProduct.imageUrl}
                          alt={featuredProduct.imageAlt || featuredProduct.title}
                          title={featuredProduct.title}
                          category="Products"
                          sourceDomain={featuredProduct.sourceDomain}
                          className="w-full h-full"
                        />
                      </View>
                    </Pressable>
                    <View className="p-4 gap-3">
                      <Pressable onPress={() => onOpenDetail(featuredProduct.id)}>
                        <View className="flex-row items-baseline justify-between gap-3">
                          <Text className="text-lg font-semibold text-ink leading-snug flex-1">
                            {featuredProduct.title}
                          </Text>
                          <Text className="font-mono text-base font-semibold text-ink">
                            {formatCurrency(featuredProduct.price)}
                          </Text>
                        </View>
                        <Text className="text-xs text-ink-secondary leading-relaxed mt-1.5">
                          {featuredProduct.summary}
                        </Text>
                      </Pressable>
                      <View className="pt-3 border-t border-stone-tint flex-row items-center justify-between gap-3">
                        <Text className="font-mono text-xs text-ink-secondary flex-1" numberOfLines={1}>
                          {featuredProduct.sourceDomain}
                        </Text>
                        <PressableScale
                          scaleTo={0.94}
                          onPress={() => onTogglePriceAlert(featuredProduct.id)}
                          className={`flex-row items-center gap-1.5 rounded-full px-4 min-h-[38px] ${
                            featuredProduct.priceAlert ? 'bg-terracotta' : 'bg-charcoal'
                          }`}
                        >
                          {featuredProduct.priceAlert ? (
                            <>
                              <Check size={14} color="#F2EFE9" />
                              <Text className="text-xs font-semibold text-stone">On wishlist</Text>
                            </>
                          ) : (
                            <Text className="text-xs font-semibold text-stone">Add to wishlist</Text>
                          )}
                        </PressableScale>
                      </View>
                    </View>
                  </View>
                )}
                {ledgerProducts.map((prod, idx) => (
                  <StaggerItem
                    key={prod.id}
                    index={idx}
                    className="rounded-[20px] bg-stone-card border border-stone-tint p-4 flex-row items-center justify-between gap-4"
                  >
                    <Pressable onPress={() => onOpenDetail(prod.id)} className="flex-1 min-w-0 gap-1.5">
                      <View className="flex-row items-center gap-2">
                        <Text className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-stone text-ink-secondary">
                          {prod.productSubcategory || 'Gear'}
                        </Text>
                        <Text className="font-mono text-xs text-ink-secondary flex-1" numberOfLines={1}>
                          {prod.sourceDomain}
                        </Text>
                      </View>
                      <Text className="text-base font-semibold text-ink" numberOfLines={1}>
                        {prod.title}
                      </Text>
                      <Text className="text-xs text-ink-secondary" numberOfLines={1}>
                        {prod.summary}
                      </Text>
                    </Pressable>
                    <View className="items-end gap-2">
                      <Text className="font-mono text-sm font-semibold text-ink">
                        {formatCurrency(prod.price)}
                      </Text>
                      <PressableScale
                        scaleTo={0.9}
                        onPress={() => onTogglePriceAlert(prod.id)}
                        className={`w-8 h-8 rounded-full items-center justify-center ${
                          prod.priceAlert ? 'bg-terracotta-soft' : 'bg-stone'
                        }`}
                      >
                        <Bell size={14} color={prod.priceAlert ? '#9A2F10' : '#5E5C56'} />
                      </PressableScale>
                    </View>
                  </StaggerItem>
                ))}
              </>
            )}
          </View>
        </ScrollView>
      </Animated.View>
      </View>
    </View>
  );
}