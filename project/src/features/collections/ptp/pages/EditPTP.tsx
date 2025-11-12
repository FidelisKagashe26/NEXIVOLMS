import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getPTP, updatePTP } from '../api';
import PTPForm from '../components/PTPForm';
import type { PromiseToPayCreate, PromiseToPayUpdate } from '../types';

const EditPTP: React.FC = () => {
  const { id = '' } = useParams();
  const nav = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['ptpItem', id],
    queryFn: () => getPTP(id),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: PromiseToPayUpdate) => updatePTP(id, payload),
    onSuccess: () => nav('/collections/ptp', { replace: true }),
  });

  if (isLoading || !data) return <div>Loading…</div>;

  const initial: PromiseToPayCreate = {
    loan: data.loan,
    expected_date: data.expected_date,
    status: data.status,
    note: data.note ?? '',
  };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit PTP</h1>
      <PTPForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default EditPTP;
