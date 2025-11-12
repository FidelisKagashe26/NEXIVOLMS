import React, { useMemo, useState } from 'react';
import type { ClientDocumentPayload, ClientDocType } from '../types';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';

interface Props {
  initial?: Partial<ClientDocumentPayload>;
  submitting?: boolean;
  onSubmit: (values: ClientDocumentPayload) => Promise<void> | void;
}

const DOC_TYPES: Array<{ value: ClientDocType; label: string }> = [
  { value: 'NIDA',       label: 'National ID (NIDA)' },
  { value: 'TIN_CERT',   label: 'TIN Certificate' },
  { value: 'PHOTO',      label: 'Photo' },
  { value: 'AGREEMENT',  label: 'Loan Agreement' },
  { value: 'OTHER',      label: 'Other' },
];

export const ClientDocumentForm: React.FC<Props> = ({ initial, submitting, onSubmit }) => {
  const [client, setClient] = useState(initial?.client ?? '' as unknown as string);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [docType, setDocType] = useState<ClientDocType>(initial?.doc_type ?? DOC_TYPES[0].value);
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [file, setFile] = useState<File | null>(null);

  const selectedTypeLabel = useMemo(
    () => DOC_TYPES.find(d => d.value === docType)?.label ?? '—',
    [docType]
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ client, title, doc_type: docType, notes, file });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* If needed, swap Client ID for a searchable select later */}
      <Input
        label="Client ID (UUID)"
        value={client}
        onChange={(e)=>setClient(e.target.value)}
        required
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Title" value={title} onChange={(e)=>setTitle(e.target.value)} required />

        <Select
          label="Document Type"
          value={docType}
          onChange={(e)=>setDocType(e.target.value as ClientDocType)}
          options={DOC_TYPES}
        />
      </div>

      <label className="block">
        <span className="block mb-1 text-sm text-gray-600">File</span>
        <input
          type="file"
          onChange={(e)=>setFile(e.target.files?.[0] ?? null)}
          aria-label="Document file"
        />
        <div className="text-xs text-gray-500 mt-1">
          {file ? `Selected: ${file.name}` : 'No file selected'}
        </div>
      </label>

      <Input
        label="Notes"
        value={notes ?? ''}
        onChange={(e)=>setNotes(e.target.value)}
      />

      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save'}
        </Button>
      </div>

      <div className="text-xs text-gray-500">
        Type: <span className="font-mono">{docType}</span> — {selectedTypeLabel}
      </div>
    </form>
  );
};
