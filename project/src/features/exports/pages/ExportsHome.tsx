import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

const ExportsHome: React.FC = () => {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Exports & Import</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card card-p">
          <h2 className="font-semibold mb-2">Full Export</h2>
          <p className="text-sm text-gray-600 mb-3">
            Export full system data (admin-only).
          </p>
          <Link to="/exports/full"><Button>Open</Button></Link>
        </div>

        <div className="card card-p">
          <h2 className="font-semibold mb-2">Tenant Export</h2>
          <p className="text-sm text-gray-600 mb-3">Export data by tenant code.</p>
          <Link to="/exports/tenant"><Button>Open</Button></Link>
        </div>

        <div className="card card-p">
          <h2 className="font-semibold mb-2">Group Export</h2>
          <p className="text-sm text-gray-600 mb-3">Export data by group UUID.</p>
          <Link to="/exports/group"><Button>Open</Button></Link>
        </div>

        <div className="card card-p">
          <h2 className="font-semibold mb-2">Client Export</h2>
          <p className="text-sm text-gray-600 mb-3">Export data by client UUID.</p>
          <Link to="/exports/client"><Button>Open</Button></Link>
        </div>

        <div className="card card-p md:col-span-2">
          <h2 className="font-semibold mb-2">Import (JSON)</h2>
          <p className="text-sm text-gray-600 mb-3">
            Import JSON dump via file or pasted JSON (admin-only).
          </p>
          <Link to="/exports/import"><Button>Open</Button></Link>
        </div>
      </div>
    </section>
  );
};

export default ExportsHome;
