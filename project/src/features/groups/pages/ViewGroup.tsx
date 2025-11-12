import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getGroup } from '../api';

const ViewGroup: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ['group', id],
    queryFn: () => getGroup(id!),
    enabled: !!id,
  });

  if (isLoading || !data) return <div>Loading…</div>;

  return (
    <div className="card card-p space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{data.name}</h1>
        <Link to={`/groups/${data.id}/edit`} className="underline">
          Edit
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div>
          <div className="text-gray-500">Code</div>
          <div>{data.code}</div>
        </div>
        <div>
          <div className="text-gray-500">Tenant</div>
          <div>{data.tenant ?? '-'}</div>
        </div>
        <div>
          <div className="text-gray-500">ID</div>
          <div>{data.id}</div>
        </div>
      </div>

      <div className="mt-2 text-sm text-gray-500">
        Manage members & meetings from the Groups section.
      </div>
    </div>
  );
};

export default ViewGroup;
