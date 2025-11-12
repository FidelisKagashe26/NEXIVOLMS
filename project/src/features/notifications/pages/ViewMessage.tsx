import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOutboxMessage } from '../api';
import type { OutboundMessageDTO } from '../types';
import { Button } from '../../../components/ui/Button';

const ViewMessage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const q = useQuery({
    queryKey: ['outboxItem', id],
    queryFn: () => getOutboxMessage(id!),
    enabled: !!id,
  });

  if (q.isLoading || !q.data) return <div>Loading…</div>;
  const m: OutboundMessageDTO = q.data;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Message — {m.id}</h1>
        <Link to="/notifications/outbox"><Button variant="secondary">Back</Button></Link>
      </div>

      <div className="card card-p">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div><div className="text-gray-500">To</div><div>{m.to}</div></div>
          <div><div className="text-gray-500">Channel</div><div>{m.channel}</div></div>
          <div><div className="text-gray-500">Status</div><div>{m.status}</div></div>
          <div><div className="text-gray-500">Created</div><div>{m.created_at}</div></div>
          <div><div className="text-gray-500">Sent At</div><div>{m.sent_at ?? '-'}</div></div>
          <div><div className="text-gray-500">Updated</div><div>{m.updated_at}</div></div>
        </div>
      </div>

      <div className="card card-p">
        <div className="text-sm text-gray-600 mb-1">Subject</div>
        <div className="text-sm">{m.subject ?? '-'}</div>
        <div className="text-sm text-gray-600 mt-4 mb-1">Body</div>
        <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto whitespace-pre-wrap">{m.body ?? '-'}</pre>
      </div>

      {m.error ? (
        <div className="card card-p">
          <div className="text-sm text-red-700 font-semibold mb-2">Error</div>
          <pre className="bg-red-50 p-3 rounded text-xs overflow-x-auto">{m.error}</pre>
        </div>
      ) : null}
    </div>
  );
};

export default ViewMessage;
