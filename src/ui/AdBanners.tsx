import React from 'react';
import { BANNER_RATIO } from '../lib/banner';
import { Image, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { api, mediaUrl } from '../lib/api';
import { useGet } from '../lib/hooks';
import { colors } from '../lib/theme';

/** The advertisement banners for one place in the customer app (the company's and paid ones), full width, 16:5. Nothing is shown when there are none. */
export function AdBanners({ position, category }: { position: 'home' | 'category' | 'store'; category?: string }) {
  const router = useRouter();
  const { width: screen } = useWindowDimensions();
  const width = Math.min(screen, 720) - 32;
  const q = useGet<any>('/ads/live', { position, ...(position === 'category' && category ? { category } : {}) });   // on a category page: that category's own banners
  const banners: any[] = q.data?.banners ?? [];
  if (!banners.length) return null;
  const open = (b: any) => {
    api(`/ads/${b.id}/click`, { method: 'POST', body: {} }).catch(() => {});
    if (b.retailer_id) router.push({ pathname: '/customer/store', params: { id: String(b.retailer_id) } });
  };
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={width + 12} decelerationRate="fast" contentContainerStyle={{ gap: 12 }} style={{ flexGrow: 0 }}>
      {banners.map((b) => (
        <Pressable key={b.id} onPress={() => open(b)} accessibilityRole="button" accessibilityLabel={b.title} style={{ width, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.surface2 }}>
          <Image source={{ uri: mediaUrl(b.image_url)! }} resizeMode="cover" style={{ width, height: width / BANNER_RATIO }} />
        </Pressable>
      ))}
    </ScrollView>
  );
}
