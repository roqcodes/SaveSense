import { resolveKineticImage } from '@/lib/kinetic-images';
import { SaveCategory } from '@/types/kinetic';
import { Image } from 'expo-image';
import {
  Calendar,
  FileText,
  Film,
  MapPin,
  Package,
  Utensils,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

interface SaveMediaThumbProps {
  imageUrl?: string;
  alt: string;
  title: string;
  category: SaveCategory;
  sourceDomain: string;
  className?: string;
  compact?: boolean;
}

const CATEGORY_ACCENT: Record<
  SaveCategory,
  { bg: string; fg: string; Icon: typeof Utensils }
> = {
  Food: { bg: 'bg-[#ECE6DC]', fg: 'text-ink', Icon: Utensils },
  Travel: { bg: 'bg-[#E5EAE4]', fg: 'text-ink', Icon: MapPin },
  Events: { bg: 'bg-terracotta-soft', fg: 'text-terracotta', Icon: Calendar },
  Watchlist: { bg: 'bg-[#242422]', fg: 'text-stone', Icon: Film },
  Products: { bg: 'bg-[#EAE7E1]', fg: 'text-ink', Icon: Package },
  General: { bg: 'bg-[#E6E1D8]', fg: 'text-ink', Icon: FileText },
};

export function SaveMediaThumb({
  imageUrl,
  alt,
  title,
  category,
  sourceDomain,
  className = '',
  compact = false,
}: SaveMediaThumbProps) {
  const [failed, setFailed] = useState(false);
  const { bg, fg, Icon } = CATEGORY_ACCENT[category];
  const source = resolveKineticImage(imageUrl);

  if (source && !failed) {
    return (
      <Image
        source={source}
        alt={alt}
        onError={() => setFailed(true)}
        className={`${className}`}
        contentFit="cover"
        style={{ width: '100%', height: '100%' }}
      />
    );
  }

  if (compact) {
    return (
      <View className={`${bg} ${fg} items-center justify-center ${className}`}>
        <Icon size={16} color={category === 'Events' ? '#9A2F10' : '#181817'} strokeWidth={1.75} />
      </View>
    );
  }

  return (
    <View className={`${bg} ${fg} justify-between p-4 ${className}`}>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="font-mono text-xs uppercase tracking-wider opacity-75 text-ink">
          {category}
        </Text>
        <Icon size={16} color={category === 'Watchlist' ? '#F2EFE9' : '#181817'} strokeWidth={1.75} />
      </View>
      <View>
        <Text className="font-semibold text-base leading-snug text-ink" numberOfLines={2}>
          {title}
        </Text>
        <Text className="font-mono text-xs opacity-70 mt-1 text-ink" numberOfLines={1}>
          {sourceDomain}
        </Text>
      </View>
    </View>
  );
}