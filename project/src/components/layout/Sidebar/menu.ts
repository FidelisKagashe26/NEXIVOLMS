import type { MenuItem } from './types';

const menu: MenuItem[] = [
  { label: 'Dashboard', to: '/' },

  {
    label: 'Clients & Groups',
    children: [
      { label: 'Clients', to: '/clients' },
      { label: 'Groups', to: '/groups' },
      { label: 'Meetings', to: '/meetings' },
    ],
  },

  {
    label: 'Loans',
    children: [
      { label: 'All Loans', to: '/loans' },
      { label: 'Arrears', to: '/loans/arrears' },
    ],
  },

  {
    label: 'Products',
    children: [
      { label: 'Loan Products', to: '/products/loan-products' },
      { label: 'Product Fees', to: '/products/fees' },
      { label: 'Penalties', to: '/products/penalties' },
      { label: 'Holidays', to: '/products/holidays' },
    ],
  },

  {
    label: 'Notifications',
    children: [
      { label: 'Send Message', to: '/notifications/send' },
      { label: 'Templates', to: '/notifications/templates' },
      { label: 'Outbox', to: '/notifications/outbox' },
      { label: 'OTP Request', to: '/notifications/otp/request' },
      { label: 'OTP Verify', to: '/notifications/otp/verify' },
    ],
  },

  {
    label: 'Reports',
    children: [
      { label: 'Collections', to: '/reports/collections' },
      { label: 'Disbursements', to: '/reports/disbursements' },
      { label: 'Portfolio at Risk', to: '/reports/par' },
      { label: 'Vintage', to: '/reports/vintage' },
    ],
  },

  {
    label: 'Accounting',
    children: [
      { label: 'GL Accounts', to: '/accounting/gl-accounts' },
      { label: 'Journals', to: '/accounting/journals' },
      { label: 'Trial Balance', to: '/accounting/trial-balance' },
    ],
  },

  {
    label: 'Compliance',
    children: [
      { label: 'CRB Batches', to: '/compliance/crb' },
    ],
  },

  {
    label: 'Administration',
    children: [
      { label: 'Roles', to: '/roles' },
      { label: 'Users', to: '/users' },
      { label: 'Tenants', to: '/tenants' },
      { label: 'Exports', to: '/exports/full' },
    ],
  },
];

export default menu;
