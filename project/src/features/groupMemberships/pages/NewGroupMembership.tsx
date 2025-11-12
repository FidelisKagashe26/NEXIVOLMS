import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createGroupMembership } from '../api';
import GroupMembershipForm from '../components/GroupMembershipForm';
import type { GroupMembershipCreate, GroupRole } from '../types';

const NewGroupMembership: React.FC = () => {
  const [params] = useSearchParams();
  const preGroup = params.get('group') ?? undefined;

  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (payload: GroupMembershipCreate) => createGroupMembership(payload),
    onSuccess: () => nav('/group-memberships', { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Group Membership</h1>
      <GroupMembershipForm
        initial={{
          group: (preGroup as unknown as string) || ('' as unknown as string),
          client: '' as unknown as string,
          role: 'member' as GroupRole,
        }}
        onSubmit={(v) => mut.mutate(v)}
        submitting={mut.isPending}
      />
    </div>
  );
};

export default NewGroupMembership;
