import React, { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useGet } from '../../src/lib/hooks';
import { Body, Button, Card, Chip, Empty, ErrorBox, H1, Loading, Muted, Row, Screen } from '../../src/ui/kit';

const UNSET = 'unset';

/** A horizontal row of chips: "All" plus the choices. Picking the chosen one again clears it. */
function Pick({ label, value, options, onChange }: { label: string; value: string; options: { key: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <>
      <Muted>{label}</Muted>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
        <Chip label="All" active={!value} onPress={() => onChange('')} />
        {options.map((o) => <Chip key={o.key} label={o.label} active={value === o.key} onPress={() => onChange(value === o.key ? '' : o.key)} />)}
      </ScrollView>
    </>
  );
}

/** Company employees the admin has created, with what each may do. Filter by zone, state and district. */
export default function StaffList() {
  const router = useRouter();
  const q = useGet<any>('/admin/staff');
  const [zone, setZone] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');

  const zones: { zone: string; states: string[] }[] = q.data?.zones ?? [];
  const staff: any[] = q.data?.staff ?? [];

  // each choice narrows the next one: a zone offers its states, a state offers the districts employees actually work in
  const stateOptions = useMemo(() => {
    const list = zone && zone !== UNSET ? zones.find((z) => z.zone === zone)?.states ?? [] : zones.flatMap((z) => z.states);
    return list.filter((s) => staff.some((e) => e.state === s)).map((s) => ({ key: s, label: s }));
  }, [zones, staff, zone]);
  const districtOptions = useMemo(
    () => [...new Set(staff.filter((e) => e.district && (!state || e.state === state) && (!zone || zone === UNSET || e.zone === zone)).map((e) => e.district as string))].sort().map((d) => ({ key: d, label: d })),
    [staff, state, zone],
  );

  const shown = staff.filter((e) =>
    (!zone || (zone === UNSET ? !e.state : e.zone === zone)) && (!state || e.state === state) && (!district || e.district === district));
  const filtering = !!(zone || state || district);
  const clear = () => { setZone(''); setState(''); setDistrict(''); };

  return (
    <Screen onRefresh={q.refetch} refreshing={q.isRefetching}>
      <H1>Company employees</H1>
      <Button title="Add employee" onPress={() => router.push('/(admin)/staff-form')} />
      {q.isLoading ? <Loading /> : q.error ? <ErrorBox error={q.error} retry={q.refetch} /> : !staff.length ? <Empty text="No company employees yet" /> : (
        <>
          <Pick label="Zone" value={zone} options={[...zones.map((z) => ({ key: z.zone, label: z.zone })), { key: UNSET, label: 'Not set' }]} onChange={(v) => { setZone(v); setState(''); setDistrict(''); }} />
          {zone !== UNSET && <Pick label="State" value={state} options={stateOptions} onChange={(v) => { setState(v); setDistrict(''); }} />}
          {zone !== UNSET && !!districtOptions.length && <Pick label="District" value={district} options={districtOptions} onChange={setDistrict} />}
          {filtering && <Row style={{ justifyContent: 'space-between' }}><Muted>{shown.length} of {staff.length} employees</Muted><Chip label="Clear filters" onPress={clear} /></Row>}
          {!shown.length ? <Empty text="No employees match these filters" /> : shown.map((s: any) => (
            <Card key={s.id} onPress={() => router.push({ pathname: '/(admin)/staff-form', params: { id: String(s.id) } })}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Body style={{ fontWeight: '700' }}>{s.name}</Body>
                <Chip label={s.is_active ? 'Active' : 'Suspended'} tone={s.is_active ? 'ok' : 'danger'} />
              </Row>
              <Muted>{s.phone}{s.email ? ` · ${s.email}` : ''}</Muted>
              <Muted>{s.state ? `${s.zone} zone · ${s.state}${s.district ? ` · ${s.district}` : ''}` : 'Territory not set'}</Muted>
              <Muted>{s.actions.length} actions · can hand out {s.grantable.length} distributor features · {s.distributors_created} distributors created</Muted>
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}
