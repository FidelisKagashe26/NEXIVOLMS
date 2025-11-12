import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getGroupMembership, updateGroupMembership } from '../api';
import GroupMembershipForm from '../components/GroupMembershipForm';
import type { GroupMembershipCreate } from '../types';

const EditGroupMembership: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['groupMembership', id],
    queryFn: () => getGroupMembership(id!),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: GroupMembershipCreate) => updateGroupMembership(id!, payload),
    onSuccess: () => nav('/group-memberships', { replace: true }),
  });

  if (isLoading || !data) return <div>Loading…</div>;

  const initial: GroupMembershipCreate = {
    group: data.group,
    client: data.client,
    role: data.role,
  };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Group Membership</h1>
      <GroupMembershipForm
        initial={initial}
        onSubmit={(v) => mut.mutate(v)}
        submitting={mut.isPending}
      />
    </div>
  );
};

export default EditGroupMembership;
