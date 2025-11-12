import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listOutbox } from '../api';
import type { OutboundMessageDTO } from '../types';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Button } from '../../../components/ui/Button';

const ListOutbox: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const search = params.get('search') || undefined;

  const q = useQuery({
    queryKey: ['outbox', { page, search }],
    queryFn: () => listOutbox({ page, search }),
  });

  const rows: OutboundMessageDTO[] = q.data?.results ?? [];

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
        <h1 className="text-xl font-semibold">Outbox</h1>
        <div className="flex gap-2">
          <form onSubmit={onSearch} className="flex gap-2">
            <input name="q" defaultValue={search} placeholder="Search…" className="border rounded px-3 py-2" />
            <Button type="submit">Search</Button>
          </form>
          <Link to="/notifications/send/new"><Button>Send Message</Button></Link>
        </div>
      </div>

      {q.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<OutboundMessageDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={<EmptyState title="No messages" />}
          columns={[
            { key: 'to', header: 'To' },
            { key: 'channel', header: 'Channel' },
            { key: 'status', header: 'Status' },
            { key: 'subject', header: 'Subject' },
            { key: 'created_at', header: 'Created' },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <Link to={`/notifications/outbox/${r.id}`} className="underline">View</Link>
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

export default ListOutbox;
