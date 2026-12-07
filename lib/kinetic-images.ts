import { ImageSource } from 'expo-image';

const LOCAL_IMAGES: Record<string, ImageSource> = {
  '/src/assets/images/avatar_maya_1796567791490.jpg': require('@/assets/kinetic/avatar_maya_1796567791490.jpg'),
  '/src/assets/images/save_ramen_1796567791412.jpg': require('@/assets/kinetic/save_ramen_1796567791412.jpg'),
  '/src/assets/images/save_kyoto_1796567793442.jpg': require('@/assets/kinetic/save_kyoto_1796567793442.jpg'),
  '/src/assets/images/save_chair_1796567792400.jpg': require('@/assets/kinetic/save_chair_1796567792400.jpg'),
  '/src/assets/images/save_event_design_1796567793002.jpg': require('@/assets/kinetic/save_event_design_1796567793002.jpg'),
  '/src/assets/images/save_film_still_1796567794814.jpg': require('@/assets/kinetic/save_film_still_1796567794814.jpg'),
};

export function resolveKineticImage(imageUrl?: string): ImageSource | undefined {
  if (!imageUrl) return undefined;
  const local = LOCAL_IMAGES[imageUrl];
  if (local) return local;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return { uri: imageUrl };
  }
  return undefined;
}

export const AVATAR_IMAGE = LOCAL_IMAGES['/src/assets/images/avatar_maya_1796567791490.jpg'];