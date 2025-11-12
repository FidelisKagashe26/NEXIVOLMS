import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { importFileDump, importJsonDump } from '../api';

const ImportData: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [jsonText, setJsonText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setOk(null);
    setErr(null);

    try {
      setLoading(true);
      if (file) {
        await importFileDump(file);
        setOk('Import (file) completed.');
      } else if (jsonText.trim()) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(jsonText);
        } catch {
          setErr('Invalid JSON text.');
          return;
        }
        await importJsonDump(parsed);
        setOk('Import (JSON text) completed.');
      } else {
        setErr('Choose a JSON file or paste JSON in the text area.');
        return;
      }
      setFile(null);
      setJsonText('');
    } catch {
      setErr('Import failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Import JSON (Admin)</h1>

      <form onSubmit={run} className="card card-p space-y-4 max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="grid gap-1">
            <span className="text-sm text-gray-600">JSON File</span>
            <input
              type="file"
              accept="application/json"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <span className="text-xs text-gray-500">Optional — if provided, file takes precedence.</span>
          </label>

          <label className="grid gap-1">
            <span className="text-sm text-gray-600">Or paste JSON</span>
            <textarea
              className="border rounded px-3 py-2 min-h-[140px]"
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='{"example":"value"}'
            />
          </label>
        </div>

        {ok && <div className="text-sm text-green-700">{ok}</div>}
        {err && <div className="text-sm text-red-700">{err}</div>}

        <Button type="submit" disabled={loading}>
          {loading ? 'Importing…' : 'Import'}
        </Button>
      </form>
    </section>
  );
};

export default ImportData;
