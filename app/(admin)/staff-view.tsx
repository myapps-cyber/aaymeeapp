import React from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useGet } from '../../src/lib/hooks';
import { Body, Button, Card, Chip, ErrorBox, H2, Loading, Muted, Row, Screen } from '../../src/ui/kit';

/** One company employee, read-only: contact, territory, role, what they may do, and what they have brought in. */
export default function StaffView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const list = useGet<any>('/admin/staff');
  if (list.isLoading) return <Loading />;
  if (list.error) return <ErrorBox error={list.error} retry={list.refetch} />;
  const s = list.data.staff.find((x: any) => String(x.id) === id);
  if (!s) return <Screen><Muted>This employee was not found.</Muted></Screen>;
  const labelOf = (cat: any[], k: string) => cat.find((c) => c.key === k)?.label ?? k;

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: true, title: s.name, headerStyle: { backgroundColor: '#0A0D17' }, headerTintColor: '#fff' }} />
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>{s.name}</H2>
          <Chip label={s.is_active ? 'Active' : 'Suspended'} tone={s.is_active ? 'ok' : 'danger'} />
        </Row>
        <Muted>Phone: {s.phone}</Muted>
        <Muted>Email: {s.email ?? 'Not set'}</Muted>
        <Muted>Territory: {s.state ? `${s.zone} zone · ${s.state}${s.district ? ` · ${s.district}` : ''}` : 'Not set'}</Muted>
        <Muted>Role: {s.role_name ?? 'Custom powers'}</Muted>
        <Muted>Distributors created: {s.distributors_created}</Muted>
      </Card>
      <Card>
        <H2>What this employee can do</H2>
        {s.actions.length ? s.actions.map((k: string) => <Body key={k}>• {labelOf(list.data.action_catalog, k)}</Body>) : <Muted>Nothing yet</Muted>}
      </Card>
      <Card>
        <H2>Distributor features they can hand out</H2>
        {s.grantable.length ? s.grantable.map((k: string) => <Body key={k}>• {labelOf(list.data.grant_catalog, k)}</Body>) : <Muted>None</Muted>}
      </Card>
      <Button title="Edit employee" onPress={() => router.push({ pathname: '/(admin)/staff-form', params: { id: String(s.id) } })} />
    </Screen>
  );
}
