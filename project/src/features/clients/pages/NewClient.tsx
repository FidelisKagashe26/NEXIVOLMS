import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createClient } from '../api';
import ClientForm from '../components/ClientForm';
import type { ClientCreate } from '../types';

const NewClient: React.FC = () => {
  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (payload: ClientCreate) => createClient(payload),
    onSuccess: () => nav('/clients', { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Client</h1>
      <ClientForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default NewClient;
