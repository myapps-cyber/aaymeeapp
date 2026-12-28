import React from 'react';
import { useGet } from '../../src/lib/hooks';
import { RoleTabs } from '../../src/ui/RoleTabs';

/** A freelancer distributor has no orders, products or team: only its retailers, what it earns, and its account. */
export default function DistributorLayout() {
  const me = useGet<any>('/distributor/me');
  if (me.data?.is_freelancer) {
    return (
      <RoleTabs
        tabs={[
          { name: 'earnings', title: 'Earnings', icon: 'cash' },
          { name: 'retailers', title: 'Retailers', icon: 'storefront' },
          { name: 'more', title: 'Account', icon: 'menu' },
        ]}
        hidden={['index', 'catalog', 'team', 'retailer-new', 'employee-new', 'offers']}
      />
    );
  }
  return (
    <RoleTabs
      tabs={[
        { name: 'index', title: 'Orders', icon: 'receipt' },
        { name: 'catalog', title: 'Products', icon: 'cube' },
        { name: 'retailers', title: 'Retailers', icon: 'storefront' },
        { name: 'team', title: 'Team', icon: 'people' },
        { name: 'more', title: 'More', icon: 'menu' },
      ]}
      hidden={['retailer-new', 'employee-new', 'offers', 'earnings']}
    />
  );
}
