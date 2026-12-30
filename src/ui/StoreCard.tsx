import React from 'react';
import { Image, Linking, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { mediaUrl } from '../lib/api';
import { colors, radius, shadow } from '../lib/theme';
import { AppText as Text } from './AppText';
import { FulfilmentOptions } from './FulfilmentOptions';
import { Button, inr, Muted } from './kit';

const SOCIAL: [string, keyof typeof Ionicons.glyphMap, string][] = [['whatsapp_url', 'logo-whatsapp', '#25D366'], ['instagram_url', 'logo-instagram', '#E1306C'], ['youtube_url', 'logo-youtube', '#FF0000'], ['facebook_url', 'logo-facebook', '#1877F2']];
const GREEN = '#15803D';

/**
 * A store as a customer sees it in a list: the shop photo beside the name, what it sells, where it is, delivery time and open now;
 * then what delivery costs and the minimum order; a strip with call and social links and the Visit store button; and, when the
 * shop has one, its notice on its own bar underneath.
 */
export function StoreCard({ s, pinned }: { s: any; pinned?: boolean }) {
  const router = useRouter();
  const open = () => router.push({ pathname: '/customer/store', params: { id: String(s.id) } });
  const about = () => router.push({ pathname: '/customer/about', params: { id: String(s.id) } });
  const photo = mediaUrl(s.photo_url);
  const place = [s.address, s.pincode].filter(Boolean).join(', ');
  const call = !!s.phone;
  const links = SOCIAL.filter(([k]) => !!s[k]);
  const delivers = s.delivery_enabled;
  return (
    <View style={{ gap: 8 }}>
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={s.name}
        style={({ pressed }) => ({ backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: pinned ? 1.5 : 1, borderColor: pinned ? colors.primary : colors.border, padding: 12, gap: 10, opacity: pressed ? 0.92 : 1, ...shadow })}>
        {pinned && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: colors.primary + '14', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Ionicons name="pin" size={12} color={colors.primary} /><Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>Your store</Text>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ width: 112, height: 112, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.primary + '12', alignItems: 'center', justifyContent: 'center' }}>
            {photo ? <Image source={{ uri: photo }} resizeMode="cover" accessibilityLabel={`${s.name} shop`} style={{ width: '100%', height: '100%' }} /> : <Ionicons name="storefront" size={40} color={colors.primary} />}
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }} numberOfLines={2}>{s.name}</Text>
            {!!s.description && <Muted numberOfLines={2}>{s.description}</Muted>}
            {!!place && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="location" size={15} color="#1D6FE0" />
                <Muted numberOfLines={1} style={{ flex: 1 }}>{place}{s.distance_km != null ? ` · ${s.distance_km} km` : ''}</Muted>
              </View>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
              {!!s.delivery_minutes && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1.5, borderColor: GREEN, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 }}>
                  <Ionicons name="time-outline" size={14} color={GREEN} /><Text style={{ color: GREEN, fontSize: 12.5, fontWeight: '700' }}>{`${s.delivery_minutes.min}-${s.delivery_minutes.max} min`}</Text>
                </View>
              )}
              <View style={{ backgroundColor: s.open_now ? GREEN : colors.danger, borderRadius: 99, paddingHorizontal: 11, paddingVertical: 4 }}>
                <Text style={{ color: '#fff', fontSize: 12.5, fontWeight: '800' }}>{s.open_now ? 'Open now' : 'Closed'}</Text>
              </View>
            </View>
          </View>
        </View>

        <FulfilmentOptions delivery={!!delivers} pickup={s.pickup_enabled !== false} />
        {(delivers || Number(s.min_order) > 0) && (
          <Muted>
            {[delivers ? `Delivery ${Number(s.delivery_fee) ? inr(Number(s.delivery_fee)) : 'free'}${s.free_delivery_above != null && Number(s.delivery_fee) ? ` • Free above ${inr(Number(s.free_delivery_above))}` : ''}` : '', Number(s.min_order) > 0 ? `Minimum order ${inr(Number(s.min_order))}` : ''].filter(Boolean).join('  ·  ')}
          </Muted>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, backgroundColor: '#E8F0FB', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 }}>
          {call && (
            <Pressable hitSlop={8} onPress={() => Linking.openURL(`tel:${s.phone}`).catch(() => {})} accessibilityLabel="Call the shop"
              style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: '#1D6FE0', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="call" size={18} color="#fff" /></Pressable>
          )}
          {links.map(([k, icon, color]) => (
            <Pressable key={k} hitSlop={8} onPress={() => Linking.openURL(s[k]).catch(() => {})} accessibilityLabel={k.replace('_url', '')}><Ionicons name={icon} size={28} color={color} /></Pressable>
          ))}
          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ minWidth: 92 }}><Button small variant="ghost" title="About us" onPress={about} /></View>
            <View style={{ minWidth: 108 }}><Button small title="Visit store" onPress={open} /></View>
          </View>
        </View>
      </Pressable>

      {!!s.notice && (
        <View accessibilityRole="text" style={{ flexDirection: 'row', alignItems: 'stretch', borderRadius: 12, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F97316', paddingHorizontal: 12, paddingVertical: 9 }}>
            <Ionicons name="megaphone" size={18} color="#fff" /><Text style={{ color: '#fff', fontSize: 13, fontWeight: '800' }}>NOTICE</Text>
          </View>
          <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#1D6FE0', paddingHorizontal: 12 }}>
            <Text numberOfLines={1} style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>{s.notice}</Text>
          </View>
        </View>
      )}
    </View>
  );
}
