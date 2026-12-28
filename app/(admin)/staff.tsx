import React, { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useGet } from '../../src/lib/hooks';
import { Select } from '../../src/ui/Select';
import { Body, Button, Card, Chip, Empty, ErrorBox, H1, Loading, Muted, Row, Screen } from '../../src/ui/kit';

const UNSET = 'unset';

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
          <Select label="Zone" value={zone || null} placeholder="All zones" clearLabel="Show all zones"
            options={[...zones.map((z) => ({ value: z.zone, label: z.zone })), { value: UNSET, label: 'Not set' }]}
            onChange={(v) => { setZone(v ? String(v) : ''); setState(''); setDistrict(''); }} />
          {zone !== UNSET && <Select label="State" value={state || null} placeholder="All states" clearLabel="Show all states" disabled={!stateOptions.length}
            options={stateOptions.map((o) => ({ value: o.key, label: o.label }))} onChange={(v) => { setState(v ? String(v) : ''); setDistrict(''); }} />}
          {zone !== UNSET && <Select label="District" value={district || null} placeholder="All districts" clearLabel="Show all districts" disabled={!districtOptions.length}
            options={districtOptions.map((o) => ({ value: o.key, label: o.label }))} onChange={(v) => setDistrict(v ? String(v) : '')} />}
          {filtering && <Row style={{ justifyContent: 'space-between' }}><Muted>{shown.length} of {staff.length} employees</Muted><Chip label="Clear filters" onPress={clear} /></Row>}
          {!shown.length ? <Empty text="No employees match these filters" /> : shown.map((s: any) => (
            <Card key={s.id} onPress={() => router.push({ pathname: '/(admin)/staff-form', params: { id: String(s.id) } })}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Body style={{ fontWeight: '700' }}>{s.name}</Body>
                <Row>
                  <Chip label={s.is_active ? 'Active' : 'Suspended'} tone={s.is_active ? 'ok' : 'danger'} />
                  <Chip label="View" onPress={() => router.push({ pathname: '/(admin)/staff-view', params: { id: String(s.id) } })} />
                </Row>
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
