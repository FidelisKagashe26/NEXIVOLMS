#!/usr/bin/env bash
set -euo pipefail

# Ensure dirs exist
mkdir -p src/app
mkdir -p src/components/layout/Sidebar

# ───────────────── router.tsx ─────────────────
cat > src/app/router.tsx <<'TSX'
import React, { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import Layout from '../components/layout/Layout'
import RequireAuth from '../components/guard/RequireAuth'
import RequirePermissions from '../components/guard/RequirePermissions'

// Auth & core pages
const Login = lazy(() => import('../features/auth/pages/Login'))
const Logout = lazy(() => import('../features/auth/pages/Logout'))
const Profile = lazy(() => import('../features/auth/pages/Profile'))
const Overview = lazy(() => import('../features/dashboard/pages/Overview'))

// Client Documents
const ListClientDocuments = lazy(() => import('../features/clientDocuments/pages/ListClientDocuments'))
const NewClientDocument   = lazy(() => import('../features/clientDocuments/pages/NewClientDocument'))
const EditClientDocument  = lazy(() => import('../features/clientDocuments/pages/EditClientDocument'))

export const router = createBrowserRouter([
  { path: '/login', element: <Login/> },
  { path: '/logout', element: <Logout/> },

  {
    element: <RequireAuth/>,
    children: [
      {
        element: <Layout/>,
        children: [
          { index: true, element: <Overview/> },
          { path: '/profile', element: <Profile/> },

          // ───────── Client Documents ─────────
          {
            path: '/client-documents',
            element: (
              <RequirePermissions anyOf={['Clients | client document | Can view client document']}>
                <ListClientDocuments/>
              </RequirePermissions>
            ),
          },
          {
            path: '/client-documents/new',
            element: (
              <RequirePermissions anyOf={['Clients | client document | Can add client document']}>
                <NewClientDocument/>
              </RequirePermissions>
            ),
          },
          {
            path: '/client-documents/:id/edit',
            element: (
              <RequirePermissions anyOf={['Clients | client document | Can change client document']}>
                <EditClientDocument/>
              </RequirePermissions>
            ),
          },
        ],
      },
    ],
  },

  { path: '*', element: <div className="p-6">Not Found</div> },
])
TSX

# ─────────────── menu.ts (Sidebar) ───────────────
cat > src/components/layout/Sidebar/menu.ts <<'TS'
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
TS

echo "✅ Router + Sidebar menu updated for Client Documents."
