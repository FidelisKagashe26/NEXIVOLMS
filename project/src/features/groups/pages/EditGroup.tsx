import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getGroup, updateGroup } from '../api';
import GroupForm from '../components/GroupForm';
import type { GroupCreate } from '../types';

const EditGroup: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['group', id],
    queryFn: () => getGroup(id!),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: GroupCreate) => updateGroup(id!, payload),
    onSuccess: () => nav('/groups', { replace: true }),
  });

  if (isLoading || !data) return <div>Loading…</div>;

  const initial: GroupCreate = {
    code: data.code,
    name: data.name,
    tenant: data.tenant ?? null,
  };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Group</h1>
      <GroupForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default EditGroup;
