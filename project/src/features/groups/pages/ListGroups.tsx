import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { listGroups, deleteGroup } from '../api';
import type { GroupDTO } from '../types';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Button } from '../../../components/ui/Button';
import HasPermission from '../../../components/guard/HasPermission';

const ListGroups: React.FC = () => {
  const [params, setParams] = useSearchParams();

  const page = Number(params.get('page') || 1);
  const search = params.get('search') || undefined;
  const code = params.get('code') || undefined;
  const tenantId = params.get('tenant__id') || undefined;

  const qc = useQueryClient();

  const groupsQ = useQuery({
    queryKey: ['groups', { page, search, code, tenantId }],
    queryFn: () =>
      listGroups({
        page,
        search,
        code,
        tenant__id: tenantId,
      }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteGroup(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['groups'] });
      const current = qc.getQueryData<{ results: GroupDTO[] }>([
        'groups',
        { page, search, code, tenantId },
      ]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set('page', String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: GroupDTO[] = groupsQ.data?.results ?? [];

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
        <h1 className="text-xl font-semibold">Groups</h1>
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
          <HasPermission perm="groupsapp.add_group">
            <Link to="/groups/new">
              <Button>New Group</Button>
            </Link>
          </HasPermission>
        </div>
      </div>

      {groupsQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<GroupDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title={search ? 'No groups match your search' : 'No groups'}
              action={
                <HasPermission perm="groupsapp.add_group">
                  <Link to="/groups/new">
                    <Button>Create group</Button>
                  </Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Name' },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <Link to={`/groups/${r.id}`} className="underline">
                    View
                  </Link>
                  <HasPermission perm="groupsapp.change_group">
                    <Link to={`/groups/${r.id}/edit`} className="underline">
                      Edit
                    </Link>
                  </HasPermission>
                  <HasPermission perm="groupsapp.delete_group">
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

      {!!groupsQ.data && (groupsQ.data.next || groupsQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="secondary"
            disabled={!groupsQ.data.previous || page <= 1}
            onClick={() => goto(page - 1)}
          >
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button
            variant="secondary"
            disabled={!groupsQ.data.next}
            onClick={() => goto(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default ListGroups;
