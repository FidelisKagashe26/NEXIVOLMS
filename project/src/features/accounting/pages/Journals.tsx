// src/features/accounting/pages/Journals.tsx
import React from "react";
import { Link } from "react-router-dom";
import HasPermission from "@/components/guard/HasPermission";
import { Button } from "@/components/ui/Button";
import ListJournals from "@/features/accounting/journals/pages/ListJournals";

const Journals: React.FC = () => {
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Journals</h1>
        <div className="space-x-2">
          {/* Fungua ukurasa wa Journals (ambao una "New Journal Entry" modal) */}
          <HasPermission perm="accounting.add_journalentry">
            <Link to="/accounting/journals">
              <Button>Open Journals</Button>
            </Link>
          </HasPermission>
        </div>
      </header>

      <div className="bg-white rounded-xl shadow p-4">
        <ListJournals />
      </div>
    </section>
  );
};

export default Journals;
