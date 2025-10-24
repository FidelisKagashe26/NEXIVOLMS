import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ClientDocumentForm } from '../components/ClientDocumentForm'
import { getClientDocument, updateClientDocument } from '../api'
import type { ClientDocumentDTO, ClientDocumentPayload } from '../types'

const EditClientDocument: React.FC = () => {
  const { id = '' } = useParams()
  const [doc, setDoc] = useState<ClientDocumentDTO | null>(null)
  const [saving, setSaving] = useState(false)
  const nav = useNavigate()

  useEffect(() => {
    let active = true
    ;(async () => {
      const d = await getClientDocument(id)
      if (active) setDoc(d)
    })()
    return () => { active = false }
  }, [id])

  async function handleSubmit(values: ClientDocumentPayload) {
    setSaving(true)
    try {
      await updateClientDocument(id, values)
      nav('/client-documents', { replace: true })
    } finally {
      setSaving(false)
    }
  }

  if (!doc) return <div>Loading…</div>

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-4">Edit Client Document</h1>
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
  )
}
export default EditClientDocument
