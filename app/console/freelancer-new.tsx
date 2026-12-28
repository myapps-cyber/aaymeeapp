import React from 'react';
import { FreelancerForm } from '../../src/ui/FreelancerForm';

/** The admin opens a freelancer account and sets the commission. */
export default function AdminFreelancerNew() {
  return <FreelancerForm path="/admin/freelancers" withRate invalidate={['/admin/freelancers']} />;
}
