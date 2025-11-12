import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getWriteOff, updateWriteOff } from '../api';
import WriteOffForm from '../components/WriteOffForm';
import type { WriteOffCreate, WriteOffUpdate } from '../types';

const EditWriteOff: React.FC = () => {
  const { id = '' } = useParams();
  const nav = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['writeoffItem', id],
    queryFn: () => getWriteOff(id),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: WriteOffUpdate) => updateWriteOff(id, payload),
    onSuccess: () => nav('/collections/writeoff', { replace: true }),
  });

  if (isLoading || !data) return <div>Loading…</div>;

  const initial: WriteOffCreate = {
    loan: data.loan,
    happened_on: data.happened_on,
    reason: data.reason ?? '',
  };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Write-off</h1>
      <WriteOffForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default EditWriteOff;
