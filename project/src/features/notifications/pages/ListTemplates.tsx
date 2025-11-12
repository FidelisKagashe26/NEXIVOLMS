import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listTemplates, deleteTemplate } from '../api';
import type { TemplateDTO } from '../types';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Button } from '../../../components/ui/Button';

const ListTemplates: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const search = params.get('search') || undefined;

  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ['templates', { page, search }],
    queryFn: () => listTemplates({ page, search }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteTemplate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['templates'] }),
  });

  const rows: TemplateDTO[] = q.data?.results ?? [];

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
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Templates</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input name="q" defaultValue={search} placeholder="Search…" className="border rounded px-3 py-2" />
            <Button type="submit">Search</Button>
          </form>
          <Link to="/notifications/templates/new"><Button>New Template</Button></Link>
        </div>
      </div>

      {q.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<TemplateDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={<EmptyState title="No templates" />}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Name' },
            { key: 'channel', header: 'Channel' },
            { key: 'is_active', header: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <Link to={`/notifications/templates/${r.id}/edit`} className="underline">Edit</Link>
                  <button
                    className="text-red-600 underline"
                    onClick={() => remove.mutate(r.id)}
                    disabled={remove.isPending}
                  >
                    {remove.isPending ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {!!q.data && (q.data.next || q.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="secondary" disabled={!q.data.previous || page <= 1} onClick={() => goto(page - 1)}>
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button variant="secondary" disabled={!q.data.next} onClick={() => goto(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default ListTemplates;
