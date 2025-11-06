// src/App.tsx
import React from "react";
import AppRouter from "./app/router";
import ErrorBoundary from "./components/common/ErrorBoundary";
import AuthProvider from "./providers/AuthProvider";
import PermissionsProvider from "./providers/PermissionsProvider";
import TenantProvider from "./providers/TenantProvider";
import QueryProvider from "./providers/QueryProvider";

export default function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <AuthProvider>
          <PermissionsProvider>
            <TenantProvider>
              <AppRouter />
            </TenantProvider>
          </PermissionsProvider>
        </AuthProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
