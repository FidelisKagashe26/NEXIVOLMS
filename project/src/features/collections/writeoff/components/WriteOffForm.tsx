import React, { useState } from 'react';
import { Input } from '../../../../components/ui/Input';
import { Button } from '../../../../components/ui/Button';
import type { WriteOffCreate } from '../types';

interface Props {
  initial?: Partial<WriteOffCreate>;
  submitting?: boolean;
  onSubmit: (values: WriteOffCreate) => Promise<void> | void;
}

const defaults: WriteOffCreate = {
  loan: '' as unknown as string,
  happened_on: '',
  reason: '',
};

const WriteOffForm: React.FC<Props> = ({ initial, submitting, onSubmit }) => {
  const [v, setV] = useState<WriteOffCreate>({ ...defaults, ...(initial ?? {}) });

  const set = <K extends keyof WriteOffCreate>(k: K, val: WriteOffCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); void onSubmit(v); }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="Loan ID (UUID)" value={v.loan as unknown as string} onChange={(e) => set('loan', e.target.value as unknown as string)} required />
        <Input label="Happened On" type="date" value={v.happened_on} onChange={(e) => set('happened_on', e.target.value)} required />
        <Input label="Reason" value={v.reason ?? ''} onChange={(e) => set('reason', e.target.value)} />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  );
};

export default WriteOffForm;
