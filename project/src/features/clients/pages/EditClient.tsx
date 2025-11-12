import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getClient, updateClient } from '../api';
import ClientForm from '../components/ClientForm';
import type { ClientCreate, ClientDTO } from '../types';

const EditClient: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['client', id],
    queryFn: () => getClient<ClientDTO>(id!),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: ClientCreate) => updateClient(id!, payload),
    onSuccess: () => nav('/clients', { replace: true }),
  });

  if (isLoading || !data) return <div>Loading…</div>;

  const initial: ClientCreate = {
    client_type: data.client_type,
    first_name: data.first_name,
    last_name: data.last_name,
    business_name: data.business_name,
    gender: data.gender ?? null,
    phone: data.phone,
    email: data.email,
    nida_id: data.nida_id,
    tin: data.tin,
    date_of_birth: data.date_of_birth ?? '',
    monthly_income: data.monthly_income ?? '',
    address_line1: data.address_line1,
    ward: data.ward,
    district: data.district,
    region: data.region,
    country: data.country,
    risk_level: data.risk_level,
    is_active: data.is_active,
    notes: data.notes,
    branch: data.branch ?? null,
  };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Client</h1>
      <ClientForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default EditClient;
