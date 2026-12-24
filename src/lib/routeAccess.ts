import type { Role } from './api';

/**
 * Screens that live outside the role tab groups but belong to some roles only, by the first part of their path.
 * The API refuses everyone else anyway; this keeps people off screens that could only show them an error (a deep link, an old
 * notification, a screen left open after switching accounts). A screen that is not listed is shared by every role.
 */
export const ROUTE_ROLES: Record<string, Role[]> = {
  console: ['admin'], recon: ['admin'],
  desk: ['admin', 'company_employee'], 'staff-commissions': ['company_employee'],
  customer: ['customer'],
  sales: ['distributor'], inventory: ['distributor'], pricing: ['distributor'], collections: ['distributor'], commission: ['distributor'],
  subscription: ['distributor'], import: ['distributor'], 'product-form': ['distributor'], 'business-summary': ['distributor'], einvoice: ['distributor'], 'retailer-manage': ['distributor'],
  'business-profile': ['distributor', 'employee'], 'product-audience': ['distributor', 'employee'],
  store: ['retailer'], 'my-plan': ['retailer'], pay: ['retailer'], 'return-new': ['retailer'],
  payments: ['distributor', 'retailer'], support: ['distributor', 'retailer'], disputes: ['distributor', 'employee', 'retailer'],
  returns: ['distributor', 'employee', 'retailer'], field: ['distributor', 'employee', 'retailer'], chat: ['distributor', 'employee', 'retailer'],
  'store-helper': ['admin', 'company_employee', 'distributor', 'employee'],
};

/** May this role open the screen whose path starts with `first` (e.g. "console")? */
export const mayOpen = (role: Role, first: string): boolean => { const allowed = ROUTE_ROLES[first]; return !allowed || allowed.includes(role); };
