import type { MenuItem } from './types'

export const MENU: MenuItem[] = [
  { label: 'Dashboard', path: '/' },

  // Existing sections (Users, Roles, Tenants) are assumed already here

  {
    label: 'Clients',
    children: [
      { label: 'List Clients', path: '/clients', required: ['Clients | client | Can view client'] },
      { label: 'New Client', path: '/clients/new', required: ['Clients | client | Can add client'] },
      {
        label: 'Client Documents',
        children: [
          { label: 'List Documents', path: '/client-documents', required: ['Clients | client document | Can view client document'] },
          { label: 'New Document', path: '/client-documents/new', required: ['Clients | client document | Can add client document'] },
        ],
        required: ['Clients | client document | Can view client document'],
      },
    ],
    required: ['Clients | client | Can view client'],
  },
]
