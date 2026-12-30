import React, { useState } from 'react';
import { Image, Modal, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, imageMime, mediaUrl, uploadRaw } from '../lib/api';
import { colors } from '../lib/theme';
import { Alert } from './alert';
import { AppText as Text } from './AppText';
import { pickPicture } from './ShopPhoto';
import { Button, Chip, Field, H2, Muted, Row } from './kit';

export const MAX_STORE_DOCS = 10;
export type StoreDoc = { id: number; kind: string; title: string | null; number: string | null; url: string };
export const DOC_KINDS: [string, string][] = [['gst', 'GST certificate'], ['licence', 'Licence'], ['fssai', 'FSSAI'], ['shop_act', 'Shop Act'], ['pan', 'PAN'], ['other', 'Other']];
export const docLabel = (d: { kind: string; title?: string | null }) => d.title || DOC_KINDS.find(([k]) => k === d.kind)?.[1] || 'Document';

/** A paper's picture, full screen on a dark background; tap anywhere or Close to leave. */
export function DocViewer({ doc, onClose }: { doc: StoreDoc | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!doc} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} accessibilityLabel="Close" style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12, paddingHorizontal: 12 }}>
        {!!doc && (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>{docLabel(doc)}</Text>
                {!!doc.number && <Text style={{ color: '#ddd', fontSize: 13 }}>{doc.number}</Text>}
              </View>
              <Ionicons name="close-circle" size={32} color="#fff" />
            </View>
            <Image source={{ uri: mediaUrl(doc.url)! }} resizeMode="contain" accessibilityLabel={docLabel(doc)} style={{ flex: 1, width: '100%' }} />
          </>
        )}
      </Pressable>
    </Modal>
  );
}

/** The retailer's own list of papers (GST certificate, licence...) that customers see under "About us": add with the camera or gallery, tap one to look at it or delete it. */
export function StoreDocuments({ documents, path, refreshKey }: { documents: StoreDoc[] | undefined; path: string; refreshKey: string }) {
  const qc = useQueryClient();
  const [kind, setKind] = useState('gst');
  const [title, setTitle] = useState('');
  const [number, setNumber] = useState('');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<StoreDoc | null>(null);
  const list = documents ?? [];
  const refresh = () => qc.invalidateQueries({ queryKey: [refreshKey] });
  async function add(fromCamera: boolean) {
    const img = await pickPicture(fromCamera, [3, 4], { crop: false, quality: 0.85 }); if (!img) return;
    const qs = [`kind=${kind}`, title.trim() ? `title=${encodeURIComponent(title.trim())}` : '', number.trim() ? `number=${encodeURIComponent(number.trim())}` : ''].filter(Boolean).join('&');
    setBusy(true);
    try { await uploadRaw(`${path}?${qs}`, img.uri, imageMime(img.mimeType)); setTitle(''); setNumber(''); refresh(); }
    catch (e: any) { Alert.alert('Paper not added', e.message); } finally { setBusy(false); }
  }
  const act = (d: StoreDoc) => Alert.alert(docLabel(d), d.number ?? undefined, [
    { text: 'View', onPress: () => setView(d) },
    { text: 'Delete', style: 'destructive' as const, onPress: () => api(`${path}/${d.id}`, { method: 'DELETE' }).then(refresh).catch((e) => Alert.alert('Failed', e.message)) },
    { text: 'Cancel', style: 'cancel' as const },
  ]);
  return (
    <View style={{ gap: 8 }}>
      <H2>{`Papers (${list.length}/${MAX_STORE_DOCS})`}</H2>
      <Muted>GST certificate, licence, FSSAI and so on. Customers see these pictures under "About us" on your store. Add only what you want them to see.</Muted>
      {list.length ? (
        <Row>
          {list.map((d) => (
            <Pressable key={d.id} onPress={() => act(d)} accessibilityRole="button" accessibilityLabel={docLabel(d)} style={{ width: 104, gap: 3 }}>
              <Image source={{ uri: mediaUrl(d.url)! }} resizeMode="cover" style={{ width: 104, height: 104, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.border }} />
              <Text numberOfLines={1} style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{docLabel(d)}</Text>
            </Pressable>
          ))}
        </Row>
      ) : <Muted>No papers added yet.</Muted>}
      {list.length < MAX_STORE_DOCS && (
        <View style={{ gap: 8 }}>
          <Row>{DOC_KINDS.map(([k, l]) => <Chip key={k} label={l} active={kind === k} onPress={() => setKind(k)} />)}</Row>
          {kind === 'other' && <Field label="What is it?" value={title} onChangeText={setTitle} maxLength={80} placeholder="e.g. Dealer certificate" />}
          <Field label="Number on it (optional)" value={number} onChangeText={setNumber} maxLength={40} autoCapitalize="characters" placeholder={kind === 'gst' ? '09ABCDE1234F1Z5' : ''} />
          <Row>
            <Button small variant="ghost" title="Take photo" loading={busy} onPress={() => add(true)} />
            <Button small variant="ghost" title="From gallery" loading={busy} onPress={() => add(false)} />
          </Row>
        </View>
      )}
      <DocViewer doc={view} onClose={() => setView(null)} />
    </View>
  );
}
