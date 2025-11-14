// App.tsx
import React from "react";
import AppRouter from "./app/router";
import ErrorBoundary from "./components/common/ErrorBoundary";
import AuthProvider from "./providers/AuthProvider";
import PermissionsProvider from "./providers/PermissionsProvider";
import TenantProvider from "./providers/TenantProvider";
import QueryProvider from "./providers/QueryProvider";
import { I18nProvider } from "./i18n/I18nProvider";
import { ThemeProvider } from "./features/theme/ThemeProvider";
import UIProvider from "./features/ui/UIProvider";
import BootGate from "./app/BootGate";

export default function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <AuthProvider>
          <PermissionsProvider>
            <TenantProvider>
              <I18nProvider>
                <ThemeProvider>
                  <UIProvider>
                    <BootGate>
                      <AppRouter />
                    </BootGate>
                  </UIProvider>
                </ThemeProvider>
              </I18nProvider>
            </TenantProvider>
          </PermissionsProvider>
        </AuthProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
