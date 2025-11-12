import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { listGroupMemberships, deleteGroupMembership } from '../api';
import type { GroupMembershipDTO } from '../types';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Button } from '../../../components/ui/Button';
import HasPermission from '../../../components/guard/HasPermission';

const ListGroupMemberships: React.FC = () => {
  const [params, setParams] = useSearchParams();

  const page = Number(params.get('page') || 1);
  const search = params.get('search') || undefined;
  const role = (params.get('role') as ('member' | 'chair' | 'secretary' | 'treasurer') | null) || undefined;
  const clientId = params.get('client__id') || undefined;
  const groupId = params.get('group__id') || undefined;

  const qc = useQueryClient();
  const gmQ = useQuery({
    queryKey: ['groupMemberships', { page, search, role, clientId, groupId }],
    queryFn: () =>
      listGroupMemberships({
        page,
        search,
        role,
        client__id: clientId,
        group__id: groupId,
      }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteGroupMembership(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['groupMemberships'] });
      const current = qc.getQueryData<{ results: GroupMembershipDTO[] }>([
        'groupMemberships',
        { page, search, role, clientId, groupId },
      ]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set('page', String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: GroupMembershipDTO[] = gmQ.data?.results ?? [];

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const term = String(fd.get('q') || '');
    const next = new URLSearchParams(params);
    if (term) next.set('search', term);
    else next.delete('search');
    next.set('page', '1');
    setParams(next, { replace: true });
  };

  const goto = (p: number) => {
    const next = new URLSearchParams(params);
    next.set('page', String(p));
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-xl font-semibold">Group Memberships</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input
              name="q"
              defaultValue={search}
              placeholder="Search…"
              className="border rounded px-3 py-2"
            />
            <Button type="submit">Search</Button>
          </form>
          <HasPermission perm="groupsapp.add_groupmembership">
            <Link to="/group-memberships/new">
              <Button>New Membership</Button>
            </Link>
          </HasPermission>
        </div>
      </div>

      {gmQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<GroupMembershipDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title={search ? 'No memberships match your search' : 'No memberships'}
              action={
                <HasPermission perm="groupsapp.add_groupmembership">
                  <Link to="/group-memberships/new">
                    <Button>Create membership</Button>
                  </Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: 'group', header: 'Group ID' },
            { key: 'client', header: 'Client ID' },
            { key: 'role', header: 'Role' },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <HasPermission perm="groupsapp.change_groupmembership">
                    <Link to={`/group-memberships/${r.id}/edit`} className="underline">
                      Edit
                    </Link>
                  </HasPermission>
                  <HasPermission perm="groupsapp.delete_groupmembership">
                    <button
                      className="text-red-600 underline disabled:opacity-50"
                      onClick={() => remove.mutate(r.id)}
                      disabled={remove.isPending}
                    >
                      {remove.isPending ? 'Deleting…' : 'Delete'}
                    </button>
                  </HasPermission>
                </div>
              ),
            },
          ]}
        />
      )}

      {!!gmQ.data && (gmQ.data.next || gmQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="secondary"
            disabled={!gmQ.data.previous || page <= 1}
            onClick={() => goto(page - 1)}
          >
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button
            variant="secondary"
            disabled={!gmQ.data.next}
            onClick={() => goto(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default ListGroupMemberships;
