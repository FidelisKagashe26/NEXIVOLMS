import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCRBBatch, generateBatch, submitBatch, downloadBatch } from '../api';
import type { CRBBatchDTO } from '../types';
import { Button } from '../../../../components/ui/Button';

const ViewCRBBatch: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const batchQ = useQuery({
    queryKey: ['crb-batch', id],
    queryFn: () => getCRBBatch(id!),
    enabled: !!id,
  });

  const mGenerate = useMutation({
    mutationFn: () => generateBatch(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['crb-batch', id] }),
  });

  const mSubmit = useMutation({
    mutationFn: () => submitBatch(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['crb-batch', id] }),
  });

  const mDownload = useMutation({
    mutationFn: () => downloadBatch(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['crb-batch', id] }),
  });

  if (batchQ.isLoading || !batchQ.data) return <div>Loading…</div>;
  const b: CRBBatchDTO = batchQ.data;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">CRB Batch — {b.id}</h1>
        <Link to="/compliance/crb">
          <Button variant="secondary">Back</Button>
        </Link>
      </div>

      <div className="card card-p">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-gray-500">As of</div>
            <div>{b.as_of}</div>
          </div>
          <div>
            <div className="text-gray-500">Provider</div>
            <div>{b.provider}</div>
          </div>
          <div>
            <div className="text-gray-500">Status</div>
            <div>{b.status}</div>
          </div>
          <div>
            <div className="text-gray-500">Records</div>
            <div>{b.record_count}</div>
          </div>
          <div>
            <div className="text-gray-500">Created</div>
            <div>{b.created_at}</div>
          </div>
          <div>
            <div className="text-gray-500">Updated</div>
            <div>{b.updated_at}</div>
          </div>
        </div>
      </div>

      <div className="card card-p space-y-3">
        <div className="text-sm text-gray-600">Actions</div>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={() => mGenerate.mutate()} disabled={mGenerate.isPending}>
            {mGenerate.isPending ? 'Generating…' : 'Generate'}
          </Button>
          <Button onClick={() => mSubmit.mutate()} disabled={mSubmit.isPending}>
            {mSubmit.isPending ? 'Submitting…' : 'Submit'}
          </Button>
          {b.file ? (
            <a className="underline" href={b.file} target="_blank" rel="noreferrer">
              Download file
            </a>
          ) : (
            <Button
              onClick={() => mDownload.mutate()}
              disabled={mDownload.isPending}
              variant="secondary"
            >
              {mDownload.isPending ? 'Preparing…' : 'Prepare Download'}
            </Button>
          )}
        </div>
      </div>

      {b.errors ? (
        <div className="card card-p">
          <div className="text-sm text-red-700 font-semibold mb-2">Errors</div>
          <pre className="bg-gray-50 p-3 rounded-lg overflow-x-auto text-xs">
            {JSON.stringify(b.errors, null, 2)}
          </pre>
        </div>
      ) : null}
    </div>
  );
};
export default ViewCRBBatch;
