import React, { useState } from 'react';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import type { TemplateCreate } from '../types';
import type { Option } from '../../../components/ui/Select';

const channelOptions: Option[] = [
  { value: 'SMS', label: 'SMS' },
  { value: 'EMAIL', label: 'Email' },
];

interface Props {
  initial?: TemplateCreate;
  submitting?: boolean;
  onSubmit(values: TemplateCreate): Promise<void> | void;
}

const defaults: TemplateCreate = {
  code: '',
  name: '',
  channel: 'SMS',
  subject: '',
  body: '',
  is_active: true,
};

const TemplateForm: React.FC<Props> = ({ initial, submitting, onSubmit }) => {
  const [v, setV] = useState<TemplateCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof TemplateCreate>(k: K, val: TemplateCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(v);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="Code" value={v.code} onChange={(e) => set('code', e.target.value)} required />
        <Input label="Name" value={v.name} onChange={(e) => set('name', e.target.value)} required />
        <Select
          label="Channel"
          value={v.channel}
          onChange={(e) => set('channel', e.target.value)}
          options={channelOptions}
        />
      </div>

      <Input label="Subject (optional for SMS)" value={v.subject ?? ''} onChange={(e) => set('subject', e.target.value)} />
      <label className="block">
        <span className="block text-sm text-gray-600 mb-1">Body</span>
        <textarea
          value={v.body}
          onChange={(e) => set('body', e.target.value)}
          className="w-full border rounded px-3 py-2 min-h-[160px]"
          required
        />
      </label>

      <label className="inline-flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={v.is_active}
          onChange={(e) => set('is_active', e.target.checked)}
        />
        Active
      </label>

      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving…' : 'Save'}
      </Button>
    </form>
  );
};

export default TemplateForm;
