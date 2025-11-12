import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createTemplate } from '../api';
import TemplateForm from '../components/TemplateForm';
import type { TemplateCreate } from '../types';

const NewTemplate: React.FC = () => {
  const nav = useNavigate();
  const mut = useMutation({
    mutationFn: (p: TemplateCreate) => createTemplate(p),
    onSuccess: () => nav('/notifications/templates', { replace: true }),
  });

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">New Template</h1>
      <TemplateForm onSubmit={(v) => mut.mutate(v)} submitting={mut.isPending} />
    </div>
  );
};

export default NewTemplate;
