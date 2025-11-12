import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getTemplate, updateTemplate } from '../api';
import TemplateForm from '../components/TemplateForm';
import type { TemplateCreate, TemplateUpdate } from '../types';

const EditTemplate: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const q = useQuery({
    queryKey: ['templateItem', id],
    queryFn: () => getTemplate(id!),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (payload: TemplateUpdate) => updateTemplate(id!, payload),
    onSuccess: () => nav('/notifications/templates', { replace: true }),
  });

  if (q.isLoading || !q.data) return <div>Loading…</div>;

  const initial: TemplateCreate = {
    code: q.data.code,
    name: q.data.name,
    channel: q.data.channel,
    subject: q.data.subject ?? '',
    body: q.data.body,
    is_active: q.data.is_active,
  };

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Template</h1>
      <TemplateForm initial={initial} onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default EditTemplate;
