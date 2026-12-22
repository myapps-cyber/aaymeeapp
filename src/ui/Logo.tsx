import React from 'react';
import { Image, View } from 'react-native';
import { AppText as Text } from './AppText';
import { colors } from '../lib/theme';

/** The AAYME "aa" mark (the real artwork, transparent background). `size` is its height in points. */
export function LogoMark({ size = 96 }: { size?: number }) {
  return <Image source={require('../../assets/logo-mark.png')} accessibilityLabel="AAYME" resizeMode="contain" style={{ width: size * 2, height: size }} />;
}

/** The AAYME wordmark ("aayme", red and black), with an optional tagline. `size` scales it: the wordmark is about 2.4 x size wide. */
export function Logo({ size = 96, tagline = true }: { size?: number; tagline?: boolean }) {
  const width = size * 2.4;
  return (
    <View style={{ alignItems: 'center' }}>
      <Image source={require('../../assets/logo-wordmark.png')} accessibilityLabel="AAYME" resizeMode="contain" style={{ width, height: width / 4.27 }} />
      {tagline && <Text style={{ color: colors.muted, fontSize: Math.max(10, size * 0.11), letterSpacing: 4, marginTop: 6 }}>B2B E-COMMERCE</Text>}
    </View>
  );
}
