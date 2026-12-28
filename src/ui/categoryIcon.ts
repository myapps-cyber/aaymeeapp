import type { Ionicons } from '@expo/vector-icons';

const ICON: [RegExp, keyof typeof Ionicons.glyphMap][] = [
  [/mobile|phone|tech|electr/i, 'phone-portrait'], [/grocer|food|kirana|daily/i, 'basket'], [/home|clean|house/i, 'home'], [/snack|fast|bakery|sweet/i, 'fast-food'],
  [/cloth|garment|fashion/i, 'shirt'], [/medic|pharma|health/i, 'medkit'], [/wood|ply|hardware|tool/i, 'hammer'], [/beauty|cosmetic|personal/i, 'sparkles'],
];
export const iconFor = (name: string): keyof typeof Ionicons.glyphMap => ICON.find(([r]) => r.test(name))?.[1] ?? 'pricetag';
export const TINT = ['#FFF1E0', '#E6F4EA', '#E7F0FD', '#FDECEF', '#F1E8FD'];
