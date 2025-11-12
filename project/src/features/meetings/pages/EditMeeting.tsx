import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getMeeting, updateMeeting } from '../api';
import MeetingForm from '../components/MeetingForm';
import type { MeetingCreate } from '../types';

const EditMeeting: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['meeting', id],
    queryFn: () => getMeeting(id!),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: MeetingCreate) => updateMeeting(id!, payload),
    onSuccess: () => nav('/meetings', { replace: true }),
  });

  if (isLoading || !data) return <div>Loading…</div>;

  const initial: MeetingCreate = {
    group: data.group,
    scheduled_at: data.scheduled_at,
    location: data.location,
    notes: data.notes,
  };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Meeting</h1>
      <MeetingForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default EditMeeting;
