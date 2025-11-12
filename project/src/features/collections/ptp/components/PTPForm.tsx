import React, { useState } from 'react';
import { Input } from '../../../../components/ui/Input';
import { Select } from '../../../../components/ui/Select';
import { Button } from '../../../../components/ui/Button';
import type { PromiseToPayCreate, PTPStatus } from '../types';
import type { Option } from '../../../../components/ui/Select';

const statusOptions: Option[] = [
  { value: 'OPEN', label: 'OPEN' },
  { value: 'KEPT', label: 'KEPT' },
  { value: 'BROKEN', label: 'BROKEN' },
  { value: 'CANCELLED', label: 'CANCELLED' },
];

interface Props {
  initial?: Partial<PromiseToPayCreate>;
  submitting?: boolean;
  onSubmit: (values: PromiseToPayCreate) => Promise<void> | void;
}

const defaults: PromiseToPayCreate = {
  loan: '' as unknown as string,
  expected_date: '',
  status: 'OPEN',
  note: '',
};

const PTPForm: React.FC<Props> = ({ initial, submitting, onSubmit }) => {
  const [v, setV] = useState<PromiseToPayCreate>({ ...defaults, ...(initial ?? {}) });

  const set = <K extends keyof PromiseToPayCreate>(k: K, val: PromiseToPayCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSubmit(v);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="Loan ID (UUID)" value={v.loan as unknown as string} onChange={(e) => set('loan', e.target.value as unknown as string)} required />
        <Input label="Expected Date" type="date" value={v.expected_date} onChange={(e) => set('expected_date', e.target.value)} required />
        <Select label="Status" value={(v.status ?? 'OPEN') as PTPStatus} onChange={(e) => set('status', e.target.value as PTPStatus)} options={statusOptions} />
      </div>
      <Input label="Note" value={v.note ?? ''} onChange={(e) => set('note', e.target.value)} />
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  );
};

export default PTPForm;
