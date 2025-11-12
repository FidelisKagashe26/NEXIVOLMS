import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { listAttendance, deleteAttendance } from '../api';
import type { AttendanceDTO } from '../types';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Button } from '../../../components/ui/Button';
import HasPermission from '../../../components/guard/HasPermission';

const ListAttendance: React.FC = () => {
  const [params, setParams] = useSearchParams();

  const page  = Number(params.get('page') || 1);
  const search = params.get('search') || undefined;
  const status = (params.get('status') as ('present'|'absent'|'late'|'excused'|null)) || undefined;
  const clientId = params.get('client__id') || undefined;
  const meetingId = params.get('meeting__id') || undefined;
  const groupId = params.get('meeting__group__id') || undefined;

  const qc = useQueryClient();

  const attendanceQ = useQuery({
    queryKey: ['attendance', { page, search, status, clientId, meetingId, groupId }],
    queryFn: () =>
      listAttendance({
        page,
        search,
        status,
        client__id: clientId,
        meeting__id: meetingId,
        meeting__group__id: groupId,
      }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteAttendance(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['attendance'] });
      const current = qc.getQueryData<{ results: AttendanceDTO[] }>([
        'attendance',
        { page, search, status, clientId, meetingId, groupId },
      ]);
      const len = current?.results?.length ?? 0;
      if (len <= 1 && page > 1) {
        const next = new URLSearchParams(params);
        next.set('page', String(page - 1));
        setParams(next, { replace: true });
      }
    },
  });

  const rows: AttendanceDTO[] = attendanceQ.data?.results ?? [];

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
        <h1 className="text-xl font-semibold">Attendance</h1>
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
          <HasPermission perm="groupsapp.add_attendance">
            <Link to="/attendance/new"><Button>New Attendance</Button></Link>
          </HasPermission>
        </div>
      </div>

      {attendanceQ.isLoading ? (
        <div>Loading…</div>
      ) : (
        <Table<AttendanceDTO>
          data={rows}
          getRowKey={(r) => r.id}
          empty={
            <EmptyState
              title={search ? 'No attendance match your search' : 'No attendance records'}
              action={
                <HasPermission perm="groupsapp.add_attendance">
                  <Link to="/attendance/new"><Button>Create attendance</Button></Link>
                </HasPermission>
              }
            />
          }
          columns={[
            { key: 'meeting', header: 'Meeting ID' },
            { key: 'client', header: 'Client ID' },
            { key: 'status', header: 'Status' },
            { key: 'remark', header: 'Remark' },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-2 text-sm">
                  <HasPermission perm="groupsapp.change_attendance">
                    <Link to={`/attendance/${r.id}/edit`} className="underline">Edit</Link>
                  </HasPermission>
                  <HasPermission perm="groupsapp.delete_attendance">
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

      {!!attendanceQ.data && (attendanceQ.data.next || attendanceQ.data.previous) && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="secondary"
            disabled={!attendanceQ.data.previous || page <= 1}
            onClick={() => goto(page - 1)}
          >
            Prev
          </Button>
          <span className="text-sm">Page {page}</span>
          <Button
            variant="secondary"
            disabled={!attendanceQ.data.next}
            onClick={() => goto(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default ListAttendance;
