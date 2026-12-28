import React, { useState } from 'react';
import { goBack } from '../../src/lib/nav';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSend } from '../../src/lib/hooks';
import { Body, Button, Card, Field, H2, Muted, Notice, Screen } from '../../src/ui/kit';

/**
 * Admin: delete a user. This anonymises the account (name, phone, email and password are removed and the person is signed out everywhere);
 * orders and the ledger stay, now under "Deleted user". It cannot be undone, so the admin types their own password.
 */
export default function UserDelete() {
  const { id, name, phone } = useLocalSearchParams<{ id: string; name?: string; phone?: string }>();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const del = useSend<{ password: string }>(`/admin/users/${id}`, { method: 'DELETE', invalidate: ['/admin/users'], success: 'User deleted', onDone: () => goBack(router) });
  return (
    <Screen>
      <Card>
        <H2>Delete {name ?? `user #${id}`}?</H2>
        {!!phone && <Muted>{phone}</Muted>}
        <Body>Their name, phone, email and password are removed and they are signed out everywhere. The phone number and email can be registered again.</Body>
        <Body>Their orders and money records stay (they are legal records), now shown as "Deleted user".</Body>
        <Notice tone="warn">This cannot be undone. It is refused while they owe money or have open orders: settle those first (or suspend the account instead).</Notice>
      </Card>
      <Field label="Your admin password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
      <Button title="Delete user" variant="danger" disabled={!password} loading={del.isPending} onPress={() => del.mutate({ password })} />
      <Button title="Cancel" variant="ghost" onPress={() => goBack(router)} />
    </Screen>
  );
}
