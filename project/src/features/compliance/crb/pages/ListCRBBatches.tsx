import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listCRBBatches } from '../api';
import type { CRBBatchDTO } from '../types';
import { Table } from '../../../../components/ui/Table';
import { EmptyState } from '../../../../components/ui/EmptyState';
import { Button } from '../../../../components/ui/Button';
import HasPermission from '../../../../components/guard/HasPermission';

const ListCRBBatches: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['crb-batches', { page: 1 }],
    queryFn: () => listCRBBatches({ page: 1 }),
  });

  const rows: CRBBatchDTO[] = data?.results ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">CRB Batches</h1>
        <HasPermission anyOf={['Compliance | crb batch | Can add crb batch']}>
          <Link to="/compliance/crb/new">
            <Button>New Batch</Button>
          </Link>
        </HasPermission>
      </div>

      {isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<CRBBatchDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title="No CRB batches yet"
              action={
                <HasPermission anyOf={['Compliance | crb batch | Can add crb batch']}>
                  <Link to="/compliance/crb/new">
                    <Button>Create first batch</Button>
                  </Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: 'as_of', header: 'As of' },
            { key: 'provider', header: 'Provider' },
            { key: 'status', header: 'Status' },
            { key: 'record_count', header: 'Records' },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <Link to={`/compliance/crb/${r.id}`} className="underline">
                    View
                  </Link>
                </div>
              ),
            },
          ]}
        />
      )}
    </div>
  );
};

export default ListCRBBatches;
