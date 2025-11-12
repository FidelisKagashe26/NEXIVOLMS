import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createPTP } from '../api';
import PTPForm from '../components/PTPForm';
import type { PromiseToPayCreate } from '../types';

const NewPTP: React.FC = () => {
  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (payload: PromiseToPayCreate) => createPTP(payload),
    onSuccess: () => nav('/collections/ptp', { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New PTP</h1>
      <PTPForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default NewPTP;
