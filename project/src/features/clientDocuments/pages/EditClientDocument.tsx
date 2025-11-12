import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ClientDocumentForm } from '../components/ClientDocumentForm';
import { getClientDocument, updateClientDocument } from '../api';
import type { ClientDocumentDTO, ClientDocumentPayload } from '../types';
import HasPermission from '../../../components/guard/HasPermission';

const EditClientDocument: React.FC = () => {
  const { id = '' } = useParams();
  const [doc, setDoc] = useState<ClientDocumentDTO | null>(null);
  const [saving, setSaving] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    let active = true;
    (async () => {
      const d = await getClientDocument(id);
      if (active) setDoc(d);
    })();
    return () => { active = false; };
  }, [id]);

  async function handleSubmit(values: ClientDocumentPayload) {
    setSaving(true);
    try {
      await updateClientDocument(id, values);
      nav('/client-documents', { replace: true });
    } finally {
      setSaving(false);
    }
  }

  if (!doc) return <div>Loading…</div>;

  return (
    <div className="card card-p">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Edit Client Document</h1>
        <HasPermission perm="clients.view_clientdocument">
          <button className="underline text-sm" onClick={() => nav('/client-documents')} type="button">
            Back to list
          </button>
        </HasPermission>
      </div>
      <ClientDocumentForm
        submitting={saving}
        initial={{
          client: doc.client,
          title: doc.title,
          doc_type: doc.doc_type,
          notes: doc.notes ?? '',
        }}
        onSubmit={handleSubmit}
      />
    </div>
  );
};
export default EditClientDocument;
