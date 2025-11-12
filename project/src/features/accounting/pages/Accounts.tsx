// src/features/accounting/pages/Accounts.tsx
import React from "react";
import { Link } from "react-router-dom";
import HasPermission from "@/components/guard/HasPermission";
import { Button } from "@/components/ui/Button";
import ListGLAccounts from "@/features/accounting/accounts/pages/ListGLAccounts";

const Accounts: React.FC = () => {
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Accounts</h1>
        <div className="space-x-2">
          <HasPermission perm="accounting.add_glaccount">
            <Link to="/accounting/gl-accounts/new">
              <Button>New GL Account</Button>
            </Link>
          </HasPermission>
        </div>
      </header>

      {/* Reuse the real list page (full table + actions) */}
      <div className="bg-white rounded-xl shadow p-4">
        <ListGLAccounts />
      </div>
    </section>
  );
};

export default Accounts;
