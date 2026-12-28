import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useGet } from '../lib/hooks';
import { colors } from '../lib/theme';
import { Body, Button, Card, Chip, Empty, ErrorBox, H1, H2, inr, Loading, Muted, Row, Screen } from './kit';
import { SearchBar } from './SearchBar';

const day = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/** A freelancer's home: what they have earned, how many retailers and orders that came from, and each earning. */
export function FreelancerEarnings({ addRoute }: { addRoute: string }) {
  const router = useRouter();
  const s = useGet<any>('/freelancer/summary');
  const [limit, setLimit] = useState(30);
  const e = useGet<any>('/freelancer/earnings', { limit });
  const stat = (label: string, value: string, tone?: string) => (
    <Card style={{ flex: 1, minWidth: 140, gap: 2 }}><Muted>{label}</Muted><Body style={{ fontWeight: '800', fontSize: 20, color: tone ?? colors.text }}>{value}</Body></Card>
  );
  return (
    <Screen onRefresh={() => { s.refetch(); e.refetch(); }} refreshing={s.isRefetching}>
      <H1>Earnings</H1>
      {s.isLoading ? <Loading /> : s.error ? <ErrorBox error={s.error} retry={s.refetch} /> : (<>
        <Row>{stat('This month', inr(Number(s.data.this_month)), colors.green)}{stat('Total earned (net)', inr(Number(s.data.net)), colors.green)}</Row>
        <Row>{stat('Retailers', String(s.data.retailers))}{stat('Delivered orders', String(s.data.delivered_orders))}</Row>
        <Muted>You earn {s.data.commission_percent}% of what your retailers buy (excluding GST), once the order is delivered. A return takes back its share{Number(s.data.reversed) ? ` (returns so far: ${inr(Math.abs(Number(s.data.reversed)))})` : ''}.</Muted>
        <Button title="Add a retailer" onPress={() => router.push(addRoute as any)} />
      </>)}
      <H2>Recent earnings</H2>
      {e.isLoading ? <Loading /> : e.error ? <ErrorBox error={e.error} retry={e.refetch} /> : !e.data.entries.length ? <Empty text="Nothing earned yet. When a retailer you added gets an order delivered, it shows here." /> : (<>
        {e.data.entries.map((x: any) => (
          <Card key={x.id}>
            <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
              <View style={{ flex: 1 }}><Body style={{ fontWeight: '700' }}>{x.shop_name ?? 'Retailer'}</Body><Muted>{`Order #${x.order_id} · ${day(x.occurred_at)} · ${x.rate_percent}% of ${inr(Number(x.basis))}`}</Muted></View>
              <Body style={{ fontWeight: '800', color: Number(x.amount) < 0 ? colors.danger : colors.green }}>{`${Number(x.amount) < 0 ? '−' : '+'} ${inr(Math.abs(Number(x.amount)))}`}</Body>
            </Row>
            {x.kind === 'reversal' && <Chip label="Return" tone="warn" />}
          </Card>
        ))}
        {e.data.total > e.data.entries.length && <Button variant="ghost" title="Show more" onPress={() => setLimit(limit + 30)} />}
      </>)}
    </Screen>
  );
}

/** The retailers a freelancer brought in, with what each has bought and what it earned. */
export function FreelancerRetailers({ createRoute }: { createRoute: string }) {
  const router = useRouter();
  const q = useGet<any>('/freelancer/retailers');
  const [find, setFind] = useState('');
  const list = (q.data?.retailers ?? []).filter((r: any) => !find.trim() || `${r.shop_name} ${r.name} ${r.phone}`.toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <Screen onRefresh={q.refetch} refreshing={q.isRefetching}>
      <H1>My retailers</H1>
      <Button title="Add a retailer" onPress={() => router.push(createRoute as any)} />
      <SearchBar value={find} onChange={setFind} placeholder="Shop name, owner name or phone number" />
      {q.isLoading ? <Loading /> : q.error ? <ErrorBox error={q.error} retry={q.refetch} /> : !q.data.retailers.length ? <Empty text="No retailers yet. Add the first one." /> : !list.length ? <Empty text="No retailer matches your search" /> : list.map((r: any) => (
        <Card key={r.id}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
            <View style={{ flex: 1 }}><Body style={{ fontWeight: '700' }}>{r.shop_name}</Body><Muted>{`${r.name} · ${r.phone} · ${r.pincode}`}</Muted></View>
            <View style={{ alignItems: 'flex-end' }}><Muted>Earned</Muted><Body style={{ fontWeight: '800', color: colors.green }}>{inr(Number(r.commission))}</Body></View>
          </Row>
          <Muted>{`${r.orders} delivered order${r.orders === 1 ? '' : 's'} · bought ${inr(Number(r.sales))}`}</Muted>
        </Card>
      ))}
    </Screen>
  );
}
