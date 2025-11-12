import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { requestOTP } from '../api';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import type { OTPRequestPayload } from '../types';
import type { Option } from '../../../components/ui/Select';

const channelOptions: Option[] = [
  { value: 'SMS', label: 'SMS' },
  { value: 'EMAIL', label: 'Email' },
];

const OTPRequestPage: React.FC = () => {
  const [v, setV] = useState<OTPRequestPayload>({ destination: '', channel: 'SMS', context: '' });

  const mut = useMutation({
    mutationFn: (p: OTPRequestPayload) => requestOTP(p),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    mut.mutate({ ...v, context: v.context || undefined });
  }

  return (
    <div className="card card-p space-y-4">
      <h1 className="text-xl font-semibold">Request OTP</h1>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="Destination" value={v.destination} onChange={(e) => setV(s => ({ ...s, destination: e.target.value }))} required />
        <Select label="Channel" value={v.channel} onChange={(e) => setV(s => ({ ...s, channel: e.target.value }))} options={channelOptions} />
        <Input label="Context (optional)" value={v.context ?? ''} onChange={(e) => setV(s => ({ ...s, context: e.target.value }))} />
        <div className="sm:col-span-3">
          <Button type="submit" disabled={mut.isPending}>
            {mut.isPending ? 'Requesting…' : 'Request OTP'}
          </Button>
        </div>
      </form>
      {mut.isSuccess && <div className="text-green-700 text-sm">OTP requested successfully.</div>}
      {mut.isError && <div className="text-red-700 text-sm">Failed to request OTP.</div>}
    </div>
  );
};

export default OTPRequestPage;
