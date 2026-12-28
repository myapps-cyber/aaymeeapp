import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useGet, useSend } from '../../src/lib/hooks';
import { Body, Button, Card, Chip, Empty, ErrorBox, Field, H1, Loading, Muted, Row, Screen, inr } from '../../src/ui/kit';

/** Freelancer distributors: how many retailers each brought in, what they have earned, and the commission rate (changed here). */
export default function Freelancers() {
  const router = useRouter();
  const q = useGet<any>('/admin/freelancers');
  const [editing, setEditing] = useState<number | null>(null);
  const [rate, setRate] = useState('');
  const save = useSend<{ percent: number }>(`/admin/freelancers/${editing}/commission`, { method: 'PUT', invalidate: ['/admin/freelancers'], success: 'Commission saved', onDone: () => setEditing(null) });
  return (
    <Screen onRefresh={q.refetch} refreshing={q.isRefetching}>
      <H1>Freelancers</H1>
      <Button title="Add freelancer" onPress={() => router.push('/console/freelancer-new')} />
      {q.isLoading ? <Loading /> : q.error ? <ErrorBox error={q.error} retry={q.refetch} /> : !q.data.freelancers.length ? <Empty text="No freelancers yet" /> : q.data.freelancers.map((x: any) => (
        <Card key={x.id}>
          <Row style={{ justifyContent: 'space-between' }}><Body style={{ fontWeight: '700' }}>{x.name}</Body><Chip label={x.is_active ? 'Active' : 'Suspended'} tone={x.is_active ? 'ok' : 'danger'} /></Row>
          <Muted>{x.phone}{x.email ? ` · ${x.email}` : ''}</Muted>
          <Muted>{x.retailers} retailers · {x.delivered_orders} delivered orders · earned {inr(Number(x.net_commission))}</Muted>
          {editing === x.id ? (
            <>
              <Field label="Commission (%)" value={rate} onChangeText={setRate} keyboardType="decimal-pad" />
              <Row><Button small title="Save" loading={save.isPending} disabled={!rate || Number.isNaN(Number(rate))} onPress={() => save.mutate({ percent: Number(rate) })} /><Button small variant="ghost" title="Cancel" onPress={() => setEditing(null)} /></Row>
              <Muted>The new rate applies to orders delivered from now on. What was already earned keeps its rate.</Muted>
            </>
          ) : (
            <Row style={{ justifyContent: 'space-between' }}><Body>Commission {x.commission_percent}%</Body><Button small variant="ghost" title="Change rate" onPress={() => { setEditing(x.id); setRate(String(x.commission_percent)); }} /></Row>
          )}
        </Card>
      ))}
    </Screen>
  );
}
