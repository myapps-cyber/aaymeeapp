import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Image, View } from 'react-native';
import { mediaUrl } from '../lib/api';

/**
 * The shop photos as a slider: one picture fills the width, swipe for the next, dots show where you are, and with several pictures
 * it moves on by itself every few seconds. A picture that cannot be loaded is skipped, and with none left nothing is drawn
 * (never an empty white box).
 */
export function PhotoSlider({ photos, alt, ratio = 16 / 9, every = 4000 }: { photos: { id: number; url: string }[]; alt: string; ratio?: number; every?: number }) {
  const [w, setW] = useState(0);
  const [bad, setBad] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const list = useRef<FlatList<any>>(null);
  const shown = photos.filter((p) => !bad.includes(p.id));
  const count = shown.length;

  useEffect(() => { setAt(0); }, [count]);
  useEffect(() => {
    if (count < 2 || !w) return;
    const t = setInterval(() => {
      setAt((i) => { const next = (i + 1) % count; list.current?.scrollToOffset({ offset: next * w, animated: true }); return next; });
    }, every);
    return () => clearInterval(t);
  }, [count, w, every]);

  if (!photos.length || !count) return null;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ borderRadius: 14, overflow: 'hidden' }}>
      {w > 0 && (
        <FlatList
          ref={list} data={shown} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(p) => String(p.id)}
          getItemLayout={(_, i) => ({ length: w, offset: w * i, index: i })}
          onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / w))}
          renderItem={({ item, index }) => (
            <Image source={{ uri: mediaUrl(item.url)! }} resizeMode="cover" accessibilityLabel={`${alt} photo ${index + 1} of ${count}`}
              onError={() => setBad((b) => (b.includes(item.id) ? b : [...b, item.id]))} style={{ width: w, aspectRatio: ratio, backgroundColor: '#EEF1F5' }} />
          )}
        />
      )}
      {count > 1 && (
        <View pointerEvents="none" style={{ position: 'absolute', bottom: 8, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
          {shown.map((p, i) => <View key={p.id} style={{ width: i === at ? 18 : 7, height: 7, borderRadius: 4, backgroundColor: i === at ? '#fff' : '#ffffffaa' }} />)}
        </View>
      )}
    </View>
  );
}
