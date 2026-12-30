import React, { useState } from 'react';
import { Image, Linking, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { mediaUrl } from '../../src/lib/api';
import { useGet } from '../../src/lib/hooks';
import { colors } from '../../src/lib/theme';
import { AppText as Text } from '../../src/ui/AppText';
import { PhotoSlider } from '../../src/ui/PhotoSlider';
import { DocViewer, docLabel, StoreDoc } from '../../src/ui/StoreDocuments';
import { Body, Card, Chip, ErrorBox, H2, Loading, Muted, Row, Screen } from '../../src/ui/kit';

/** About a store: its own write-up, where it is and when it opens, and the pictures of its papers (GST certificate, licence...) it chose to show. */
export default function StoreAbout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useGet<any>(`/customer/stores/${id}/about`);
  const [view, setView] = useState<StoreDoc | null>(null);
  if (q.isLoading) return <Screen><Loading /></Screen>;
  if (q.error) return <Screen><ErrorBox error={q.error} retry={q.refetch} /></Screen>;
  const s = q.data.store; const docs: StoreDoc[] = q.data.documents ?? [];
  const since = s.since ? new Date(s.since).getFullYear() : null;
  return (
    <Screen onRefresh={() => q.refetch()} refreshing={q.isRefetching}>
      <Card>
        <PhotoSlider photos={s.photos ?? []} alt={`${s.name} shop`} />
        <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text }}>{s.name}</Text>
        <Row>
          <View style={{ backgroundColor: s.open_now ? colors.ok : colors.danger, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{s.open_now ? 'Open now' : 'Closed'}</Text>
          </View>
          {s.opens_at && s.closes_at && <Chip label={`${s.opens_at} - ${s.closes_at}`} />}
          {!!since && <Chip label={`On AAYME since ${since}`} />}
        </Row>
      </Card>

      <Card>
        <H2>About us</H2>
        {s.about_text || s.description ? <Body>{s.about_text || s.description}</Body> : <Muted>This store has not added its story yet.</Muted>}
        {!!s.about_text && !!s.description && <Muted>{s.description}</Muted>}
      </Card>

      <Card>
        <H2>Find us</H2>
        {!!s.address && (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
            <Ionicons name="location" size={18} color={colors.primary} />
            <Body style={{ flex: 1 }}>{s.address}{s.pincode ? `, ${s.pincode}` : ''}</Body>
          </View>
        )}
        {!!s.phone && (
          <Pressable onPress={() => Linking.openURL(`tel:${s.phone}`).catch(() => {})} accessibilityRole="button" accessibilityLabel="Call the shop" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="call" size={18} color={colors.primary} /><Body style={{ color: colors.primary, fontWeight: '700' }}>{s.phone}</Body>
          </Pressable>
        )}
        {!s.address && !s.phone && <Muted>No address added.</Muted>}
      </Card>

      <Card>
        <H2>Licences and papers</H2>
        {docs.length ? (
          <>
            <Muted>Tap a picture to see it full size.</Muted>
            <Row>
              {docs.map((d) => (
                <Pressable key={d.id} onPress={() => setView(d)} accessibilityRole="button" accessibilityLabel={docLabel(d)} style={{ width: 104, gap: 3 }}>
                  <Image source={{ uri: mediaUrl(d.url)! }} resizeMode="cover" style={{ width: 104, height: 104, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.border }} />
                  <Text numberOfLines={1} style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{docLabel(d)}</Text>
                  {!!d.number && <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 11 }}>{d.number}</Text>}
                </Pressable>
              ))}
            </Row>
          </>
        ) : <Muted>This store has not added its GST or licence pictures yet.</Muted>}
      </Card>
      <DocViewer doc={view} onClose={() => setView(null)} />
    </Screen>
  );
}
