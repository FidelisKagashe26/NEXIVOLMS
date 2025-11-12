import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getAttendance, updateAttendance } from '../api';
import AttendanceForm from '../components/AttendanceForm';
import type { AttendanceCreate, AttendanceUpdate } from '../types';
import HasPermission from '../../../components/guard/HasPermission';

const EditAttendance: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['attendanceItem', id],
    queryFn: () => getAttendance(id!),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: AttendanceUpdate) => updateAttendance(id!, payload),
    onSuccess: () => nav('/attendance', { replace: true }),
  });

  if (isLoading || !data) return <div>Loading…</div>;

  const initial: AttendanceCreate = {
    meeting: data.meeting,
    client: data.client,
    status: data.status,
    remark: data.remark,
  };

  return (
    <div className="card card-p">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Edit Attendance</h1>
        <HasPermission perm="groupsapp.view_attendance">
          <button className="underline text-sm" onClick={() => nav('/attendance')} type="button">
            Back to list
          </button>
        </HasPermission>
      </div>
      <AttendanceForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default EditAttendance;
