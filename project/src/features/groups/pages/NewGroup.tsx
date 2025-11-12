import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createGroup } from '../api';
import GroupForm from '../components/GroupForm';
import type { GroupCreate } from '../types';

const NewGroup: React.FC = () => {
  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (payload: GroupCreate) => createGroup(payload),
    onSuccess: () => nav('/groups', { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Group</h1>
      <GroupForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default NewGroup;
