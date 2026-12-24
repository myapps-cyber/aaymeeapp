import { mayOpen, ROUTE_ROLES } from '../src/lib/routeAccess';

describe('screens that belong to some roles only', () => {
  it('keeps each role on its own screens', () => {
    expect(mayOpen('admin', 'console')).toBe(true);
    for (const r of ['retailer', 'distributor', 'customer', 'employee', 'company_employee'] as const) expect(mayOpen(r, 'console')).toBe(false);
    expect(mayOpen('retailer', 'store')).toBe(true);
    expect(mayOpen('customer', 'store')).toBe(false);
    expect(mayOpen('customer', 'customer')).toBe(true);
    expect(mayOpen('retailer', 'customer')).toBe(false);
    expect(mayOpen('distributor', 'sales')).toBe(true);
    expect(mayOpen('retailer', 'sales')).toBe(false);
    expect(mayOpen('company_employee', 'desk')).toBe(true);
    expect(mayOpen('retailer', 'desk')).toBe(false);
  });
  it('leaves screens that every role uses open to everyone', () => {
    for (const r of ['admin', 'company_employee', 'distributor', 'employee', 'retailer', 'customer'] as const) {
      expect(mayOpen(r, 'order')).toBe(true);
      expect(mayOpen(r, 'security')).toBe(true);
      expect(mayOpen(r, 'some-new-screen')).toBe(true);
    }
  });
  it('lists only real roles', () => {
    const roles = new Set(['admin', 'company_employee', 'distributor', 'employee', 'retailer', 'customer']);
    for (const list of Object.values(ROUTE_ROLES)) for (const r of list) expect(roles.has(r)).toBe(true);
  });
});
