import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { fieldErrors } from '../lib/hooks';
import { goBack } from '../lib/nav';
import { toast } from './Toast';
import { Button, Card, Field, Muted, Notice, Screen } from './kit';

/**
 * Open a freelancer distributor: someone who brings retailers into AAYME and adds them under themselves. There is no plan, no payment
 * and no catalogue. The admin also sets what the freelancer earns (a percent of what their retailers buy); a company employee opens
 * the account and the admin sets the rate afterwards.
 */
export function FreelancerForm({ path, withRate, invalidate }: { path: string; withRate: boolean; invalidate: string[] }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [f, setF] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function submit() {
    setErrors({}); setBusy(true);
    try {
      await api(path, { body: {
        name: f.name, phone: f.phone, password: f.password,
        ...(f.email ? { email: f.email } : {}), ...(f.business_name ? { business_name: f.business_name } : {}),
        ...(f.city ? { city: f.city } : {}), ...(f.pincode ? { pincode: f.pincode } : {}),
        ...(withRate ? { commission_percent: Number(f.rate || 0) } : {}),
      } });
      invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      toast.success('Freelancer added'); goBack(router);
    } catch (e: any) { setErrors({ ...fieldErrors(e), _: e.message }); } finally { setBusy(false); }
  }

  return (
    <Screen>
      <Card>
        <Muted>A freelancer adds retailers directly under themselves. Those retailers order from other distributors, and the freelancer earns a commission on what they buy. No plan, payment or product list is needed.</Muted>
      </Card>
      <Field label="Name" value={f.name} onChangeText={set('name')} autoCapitalize="words" error={errors.name} />
      <Field label="Phone (login id)" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" maxLength={10} error={errors.phone} />
      <Field label="Password (8+ characters)" value={f.password} onChangeText={set('password')} secureTextEntry error={errors.password} />
      <Field label="Email (optional, for sign-in codes)" value={f.email} onChangeText={set('email')} keyboardType="email-address" error={errors.email} />
      <Field label="Business or display name (optional)" value={f.business_name} onChangeText={set('business_name')} autoCapitalize="words" error={errors.business_name} />
      <Field label="City (optional)" value={f.city} onChangeText={set('city')} autoCapitalize="words" error={errors.city} />
      <Field label="Pincode (optional)" value={f.pincode} onChangeText={set('pincode')} keyboardType="number-pad" maxLength={6} error={errors.pincode} />
      {withRate
        ? <Field label="Commission (% of order value, excluding GST)" value={f.rate} onChangeText={set('rate')} keyboardType="decimal-pad" placeholder="e.g. 2.5" error={errors.commission_percent} />
        : <Muted>Their commission starts at 0%. The admin sets the rate.</Muted>}
      {!!errors._ && <Notice>{errors._}</Notice>}
      <Button title="Add freelancer" onPress={submit} loading={busy} />
    </Screen>
  );
}
