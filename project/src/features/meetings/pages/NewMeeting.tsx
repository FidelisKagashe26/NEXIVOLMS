import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createMeeting } from '../api';
import MeetingForm from '../components/MeetingForm';
import type { MeetingCreate } from '../types';

const NewMeeting: React.FC = () => {
  const [params] = useSearchParams();
  const preGroup = params.get('group__id') ?? undefined; // prefill via ?group__id=...
  const nav = useNavigate();

  const mut = useMutation({
    mutationFn: (payload: MeetingCreate) => createMeeting(payload),
    onSuccess: () => nav('/meetings', { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Meeting</h1>
      <MeetingForm
        initial={{
          group: (preGroup as unknown as string) ?? ('' as unknown as string),
          scheduled_at: '',
          location: '',
          notes: '',
        }}
        onSubmit={(v) => mut.mutate(v)}
        submitting={mut.isPending}
      />
    </div>
  );
};

export default NewMeeting;
