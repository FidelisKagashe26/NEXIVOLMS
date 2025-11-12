import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { ExportFormat } from '../api';
import { exportTenant } from '../api';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const ExportTenant: React.FC = () => {
  const [code, setCode] = useState('');
  const [format, setFormat] = useState<ExportFormat>('json');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) {
      setErr('Tenant code is required.');
      return;
    }
    setErr(null);
    setLoading(true);
    try {
      const { blob, ext } = await exportTenant(code.trim(), { format });
      downloadBlob(blob, `tenant-${code}.${ext}`);
    } catch {
      setErr('Export failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Tenant Export</h1>
      <form onSubmit={run} className="card card-p space-y-4 max-w-xl">
        <label className="grid gap-1">
          <span className="text-sm text-gray-600">Tenant Code</span>
          <input
            className="border rounded px-3 py-2"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. TENANT_001"
            required
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm text-gray-600">Format</span>
          <select
            className="border rounded px-3 py-2"
            value={format}
            onChange={(e) => setFormat(e.target.value as ExportFormat)}
          >
            <option value="json">JSON</option>
            <option value="excel">Excel (.xlsx)</option>
            <option value="pdf">PDF</option>
          </select>
        </label>

        {err && <div className="text-sm text-red-600">{err}</div>}

        <Button type="submit" disabled={loading}>
          {loading ? 'Exporting…' : 'Download'}
        </Button>
      </form>
    </section>
  );
};

export default ExportTenant;
