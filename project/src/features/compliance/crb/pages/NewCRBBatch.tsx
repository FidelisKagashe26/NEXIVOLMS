import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createCRBBatch } from '../api';
import type { CRBBatchCreate } from '../types';
import { Button } from '../../../../components/ui/Button';
import { Select } from '../../../../components/ui/Select';
import { Input } from '../../../../components/ui/Input';

const providerOptions = [
  { value: 'CREDITINFO', label: 'Creditinfo Tanzania' },
  { value: 'DNB', label: 'Dun & Bradstreet Tanzania' },
];

const NewCRBBatch: React.FC = () => {
  const nav = useNavigate();
  const [v, setV] = useState<CRBBatchCreate>({ provider: 'CREDITINFO', as_of: '', file: null });

  const mut = useMutation({
    mutationFn: (payload: CRBBatchCreate) => createCRBBatch(payload),
    onSuccess: (dto) => nav(`/compliance/crb/${dto.id}`, { replace: true }),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    mut.mutate(v);
  }

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New CRB Batch</h1>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label="Provider"
            value={v.provider}
            onChange={(e) =>
              setV((s) => ({ ...s, provider: e.target.value as CRBBatchCreate['provider'] }))
            }
            options={providerOptions}
          />
          <Input
            label="As of"
            type="date"
            value={v.as_of}
            onChange={(e) => setV((s) => ({ ...s, as_of: e.target.value }))}
            required
          />
          <label className="block">
            <span className="block mb-1 text-sm text-gray-600">Attach file (optional)</span>
            <input
              type="file"
              onChange={(e) =>
                setV((s) => ({
                  ...s,
                  file: e.target.files && e.target.files[0] ? e.target.files[0] : null,
                }))
              }
            />
          </label>
        </div>
        <Button type="submit" disabled={mut.isPending}>
          {mut.isPending ? 'Creating…' : 'Create Batch'}
        </Button>
      </form>
    </div>
  );
};
export default NewCRBBatch;
