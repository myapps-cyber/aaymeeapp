import React from 'react';
import { Stack } from 'expo-router';
import { FreelancerForm } from '../../src/ui/FreelancerForm';

/** A company employee opens a freelancer account. */
export default function FreelancerNew() {
  return (<>
    <Stack.Screen options={{ headerShown: true, title: 'Add freelancer', headerStyle: { backgroundColor: '#0A0D17' }, headerTintColor: '#fff' }} />
    <FreelancerForm path="/staff/onboarding/freelancer" withRate={false} invalidate={['/staff/distributors']} />
  </>);
}
