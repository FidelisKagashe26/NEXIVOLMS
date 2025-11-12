import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getClient } from '../api';
import type { ClientDTO } from '../types';

const ViewClient: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ['client', id],
    queryFn: ()=>getClient<ClientDTO>(id!),
    enabled: !!id,
  });

  if (isLoading || !data) return <div>Loading…</div>;

  const name = data.client_type === 'PERSON'
    ? [(data.first_name ?? ''), (data.last_name ?? '')].filter(Boolean).join(' ')
    : (data.business_name ?? '');

  return (
    <div className="space-y-4">
      <div className="card card-p">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">{name}</h1>
          <Link to={`/clients/${data.id}/edit`} className="underline">Edit</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm mt-3">
          <div><div className="text-gray-500">Type</div><div>{data.client_type}</div></div>
          <div><div className="text-gray-500">Gender</div><div>{data.gender ?? '-'}</div></div>
          <div><div className="text-gray-500">Phone</div><div>{data.phone}</div></div>
          <div><div className="text-gray-500">Email</div><div>{data.email ?? '-'}</div></div>
          <div><div className="text-gray-500">Risk</div><div>{data.risk_level}</div></div>
          <div><div className="text-gray-500">Active</div><div>{data.is_active ? 'Yes' : 'No'}</div></div>
          <div><div className="text-gray-500">Address</div><div>{data.address_line1 ?? '-'}</div></div>
          <div><div className="text-gray-500">Region</div><div>{data.region ?? '-'}</div></div>
          <div><div className="text-gray-500">Country</div><div>{data.country ?? '-'}</div></div>
        </div>
      </div>

      <div className="card card-p">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Documents</h2>
          <Link to={`/client-documents/new?client=${data.id}`} className="underline">Add Document</Link>
        </div>
        <div className="text-sm text-gray-500">Use the Client Documents section to manage uploads.</div>
      </div>
    </div>
  );
};
export default ViewClient;
