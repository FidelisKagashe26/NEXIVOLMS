import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { sendNotification } from '../api';
import SendNotificationForm from '../components/SendNotificationForm';
import type { SendRequestPayload } from '../types';

const NewSend: React.FC = () => {
  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (p: SendRequestPayload) => sendNotification(p),
    onSuccess: (msg) => nav(`/notifications/outbox/${msg.id}`, { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Send Notification</h1>
      <SendNotificationForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default NewSend;
