import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createAttendance } from '../api';
import AttendanceForm from '../components/AttendanceForm';
import type { AttendanceCreate } from '../types';
import HasPermission from '../../../components/guard/HasPermission';

const NewAttendance: React.FC = () => {
  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (payload: AttendanceCreate) => createAttendance(payload),
    onSuccess: () => nav('/attendance', { replace: true }),
  });

  return (
    <div className="card card-p">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">New Attendance</h1>
        <HasPermission perm="groupsapp.view_attendance">
          <button className="underline text-sm" onClick={() => nav('/attendance')} type="button">
            Back to list
          </button>
        </HasPermission>
      </div>
      <AttendanceForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default NewAttendance;
