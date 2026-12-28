import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useGet } from '../../src/lib/hooks';
import { colors, radius } from '../../src/lib/theme';
import { AppText as Text } from '../../src/ui/AppText';
import { AdBanners } from '../../src/ui/AdBanners';
import { iconFor, TINT } from '../../src/ui/categoryIcon';
import { BasketBar } from '../../src/ui/BasketBar';
import { ProductGrid } from '../../src/ui/ProductTile';
import { SortFilterBar } from '../../src/ui/FilterSheet';
import { Empty, ErrorBox, H2, Loading, Screen } from '../../src/ui/kit';

const SORTS = [{ value: 'relevance', label: 'Relevance' }, { value: 'price_asc', label: 'Price: low to high' }, { value: 'price_desc', label: 'Price: high to low' }, { value: 'discount', label: 'Discount' }];
const PRICES: [string, number | undefined, number | undefined][] = [['Any price', undefined, undefined], ['Under ₹100', undefined, 100], ['₹100 – ₹500', 100, 500], ['₹500 – ₹2,000', 500, 2000], ['Over ₹2,000', 2000, undefined]];

/** A category: its sub-categories as tiles (tap one to see only its products), a Sort / Filter bar (price, brand, availability in a sheet), then the products. */
export default function CustomerCategory() {
  const params = useLocalSearchParams<{ name?: string; sub?: string; q?: string }>();
  const [sub, setSub] = useState(params.sub ?? '');
  const [brand, setBrand] = useState('');
  const [sort, setSort] = useState('relevance');
  const [price, setPrice] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [limit, setLimit] = useState(30);
  const [, lo, hi] = PRICES[price];
  const r = useGet<any>('/customer/products', { category: params.name || undefined, q: params.q || undefined, sub_category: sub || undefined, brand: brand || undefined, sort, min_price: lo, max_price: hi, in_stock: inStock ? '1' : undefined, limit });
  const f = r.data?.facets;
  return (
    <View style={{ flex: 1 }}>
    <Screen onRefresh={() => r.refetch()} refreshing={r.isRefetching}>
      <AdBanners position="category" category={params.name} />
      <H2>{params.name || 'All products'}</H2>
      {!!f?.sub_categories.length && (
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.muted, fontSize: 13, fontWeight: '700' }}>{sub ? `${params.name || 'All'} › ${sub}` : 'Shop by sub-category'}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
            {[{ name: '', products: r.data.total }, ...f.sub_categories].map((c: any, i: number) => {
              const on = sub === c.name;
              return (
                <Pressable key={c.name || 'all'} onPress={() => setSub(c.name)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={c.name || 'All'} style={{ width: '25%', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 62, height: 62, borderRadius: 18, backgroundColor: TINT[i % TINT.length], alignItems: 'center', justifyContent: 'center', borderWidth: on ? 2 : 0, borderColor: colors.primary }}>
                    <Ionicons name={c.name ? iconFor(c.name) : 'grid'} size={28} color={colors.primary} />
                  </View>
                  <Text numberOfLines={2} style={{ color: on ? colors.primary : colors.text, fontSize: 12, textAlign: 'center', fontWeight: on ? '800' : '500' }}>{c.name || 'All'}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
      <SortFilterBar sorts={SORTS} sort={sort} onSort={setSort} total={r.data?.total}
        groups={[
          { key: 'price', title: 'Price', options: PRICES.slice(1).map(([l], i) => ({ value: String(i + 1), label: l })) },
          ...(f?.brands.length ? [{ key: 'brand', title: 'Brand', options: f.brands.map((b: any) => ({ value: b.name, label: b.name, count: b.products })) }] : []),
          { key: 'stock', title: 'Availability', options: [{ value: '1', label: 'In stock only' }] },
        ]}
        values={{ price: price ? String(price) : '', brand, stock: inStock ? '1' : '' }}
        onApply={(v) => { setPrice(Number(v.price || 0)); setBrand(v.brand ?? ''); setInStock(v.stock === '1'); }} />
      {r.isLoading ? <Loading /> : r.error ? <ErrorBox error={r.error} retry={r.refetch} /> : !r.data.products.length ? <Empty text="No products match these filters. Try removing a filter." /> : (<>
        <ProductGrid products={r.data.products} />
        {r.data.total > r.data.products.length && <Pressable onPress={() => setLimit(limit + 30)} style={{ alignItems: 'center', padding: 12 }}><Text style={{ color: colors.primary, fontWeight: '800' }}>Show more</Text></Pressable>}
      </>)}
      <View style={{ height: 8 }} />
    </Screen>
    <BasketBar />
    </View>
  );
}
