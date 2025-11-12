import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createWriteOff } from '../api';
import WriteOffForm from '../components/WriteOffForm';
import type { WriteOffCreate } from '../types';

const NewWriteOff: React.FC = () => {
  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (payload: WriteOffCreate) => createWriteOff(payload),
    onSuccess: () => nav('/collections/writeoff', { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Write-off</h1>
      <WriteOffForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default NewWriteOff;
