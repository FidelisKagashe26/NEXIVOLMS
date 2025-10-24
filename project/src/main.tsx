import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { router } from './app/router'
import { queryClient } from './app/queryClient'
import { AuthProvider } from './providers/AuthProvider'
import { TenantProvider } from './providers/TenantProvider'
import { PermissionsProvider } from './providers/PermissionsProvider'
import './index.css'
import { Loading } from './components/ui/Loading'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <TenantProvider>
        <PermissionsProvider>
          <QueryClientProvider client={queryClient}>
            <Suspense fallback={<Loading/>}>
              <RouterProvider router={router} />
            </Suspense>
          </QueryClientProvider>
        </PermissionsProvider>
      </TenantProvider>
    </AuthProvider>
  </React.StrictMode>
)
