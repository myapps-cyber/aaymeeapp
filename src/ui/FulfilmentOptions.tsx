import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../lib/theme';
import { AppText as Text } from './AppText';

const GREEN = '#15803D';

function Option({ icon, title, sub, on, onPress, readOnly }: { icon: React.ReactNode; title: string; sub: string; on: boolean; onPress?: () => void; readOnly?: boolean }) {
  const body = (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, opacity: on || !readOnly ? 1 : 0.45 }}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={{ color: on ? GREEN : colors.text, fontWeight: '800', fontSize: 14 }}>{title}</Text>
        <Text style={{ color: colors.muted, fontSize: 12.5 }}>{sub}</Text>
      </View>
      {/* the tick: a green circle with a white tick when this option is on, an empty ring when it is off */}
      {on
        ? <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="checkmark" size={16} color="#fff" /></View>
        : <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.border }} />}
    </View>
  );
  if (readOnly) return <View style={{ flex: 1 }}>{body}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={title}
      style={{ flex: 1, borderWidth: 1.5, borderColor: on ? GREEN : colors.border, borderRadius: 12, padding: 10, backgroundColor: on ? '#F0FDF4' : colors.surface }}>{body}</Pressable>
  );
}

/**
 * Home delivery and self pickup, each with a tick when on. Read-only on a store's card and page (what the shop offers);
 * with `onChange` it is a pair of tappable cards (the retailer's settings, the customer's choice at checkout).
 */
export function FulfilmentOptions({ delivery, pickup, onChange, readOnly = true }: { delivery: boolean; pickup: boolean; onChange?: (next: { delivery: boolean; pickup: boolean }) => void; readOnly?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, backgroundColor: readOnly ? '#F1F5F9' : 'transparent', borderRadius: 14, padding: readOnly ? 10 : 0 }}>
      <Option readOnly={readOnly} on={delivery} title="Home Delivery" sub="by Retailer" icon={<MaterialCommunityIcons name="moped" size={30} color={delivery ? GREEN : colors.muted} />}
        onPress={() => onChange?.({ delivery: !delivery, pickup })} />
      {readOnly && <View style={{ width: 1, backgroundColor: colors.border }} />}
      <Option readOnly={readOnly} on={pickup} title="Self Pickup" sub="By Customer from Shop" icon={<MaterialCommunityIcons name="storefront-outline" size={30} color={pickup ? GREEN : colors.muted} />}
        onPress={() => onChange?.({ delivery, pickup: !pickup })} />
    </View>
  );
}
