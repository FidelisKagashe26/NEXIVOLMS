import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClientDocumentForm } from '../components/ClientDocumentForm';
import { createClientDocument } from '../api';
import HasPermission from '../../../components/guard/HasPermission';
import type { ClientDocumentPayload } from '../types';

const NewClientDocument: React.FC = () => {
  const [saving, setSaving] = useState(false);
  const nav = useNavigate();

  async function handleSubmit(values: ClientDocumentPayload) {
    setSaving(true);
    try {
      await createClientDocument(values);
      nav('/client-documents', { replace: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card card-p">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">New Client Document</h1>
        <HasPermission perm="clients.view_clientdocument">
          <button className="underline text-sm" onClick={() => nav('/client-documents')} type="button">
            Back to list
          </button>
        </HasPermission>
      </div>
      <ClientDocumentForm onSubmit={handleSubmit} submitting={saving} />
    </div>
  );
};

export default NewClientDocument;
