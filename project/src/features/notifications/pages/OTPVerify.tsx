import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { verifyOTP } from '../api';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import type { OTPVerifyPayload } from '../types';

const OTPVerifyPage: React.FC = () => {
  const [v, setV] = useState<OTPVerifyPayload>({ token: '', destination: '', context: '' });

  const mut = useMutation({
    mutationFn: (p: OTPVerifyPayload) => verifyOTP({ ...p, destination: p.destination || undefined, context: p.context || undefined }),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    mut.mutate(v);
  }

  return (
    <div className="card card-p space-y-4">
      <h1 className="text-xl font-semibold">Verify OTP</h1>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="OTP Token" value={v.token} onChange={(e) => setV(s => ({ ...s, token: e.target.value }))} required />
        <Input label="Destination (optional)" value={v.destination ?? ''} onChange={(e) => setV(s => ({ ...s, destination: e.target.value }))} />
        <Input label="Context (optional)" value={v.context ?? ''} onChange={(e) => setV(s => ({ ...s, context: e.target.value }))} />
        <div className="sm:col-span-3">
          <Button type="submit" disabled={mut.isPending}>
            {mut.isPending ? 'Verifying…' : 'Verify'}
          </Button>
        </div>
      </form>
      {mut.isSuccess && <div className="text-green-700 text-sm">OTP verified.</div>}
      {mut.isError && <div className="text-red-700 text-sm">Invalid or expired token.</div>}
    </div>
  );
};

export default OTPVerifyPage;
