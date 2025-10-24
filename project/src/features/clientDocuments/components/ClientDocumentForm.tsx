import React, { useState } from 'react'
import type { ClientDocumentPayload } from '../types'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Button } from '../../../components/ui/Button'

interface Props {
  initial?: Partial<ClientDocumentPayload>
  submitting?: boolean
  onSubmit: (values: ClientDocumentPayload) => Promise<void> | void
}

// If you have a fixed doc type list in backend, mirror it here.
// Using free string options so we keep strict typing without `any`.
const DOC_TYPES = [
  { value: 'NATIONAL_ID', label: 'National ID' },
  { value: 'PASSPORT', label: 'Passport' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'OTHER', label: 'Other' },
]

export const ClientDocumentForm: React.FC<Props> = ({ initial, submitting, onSubmit }) => {
  const [client, setClient] = useState(initial?.client ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [docType, setDocType] = useState(initial?.doc_type ?? DOC_TYPES[0].value)
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [file, setFile] = useState<File | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({ client, title, doc_type: docType, notes, file })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* For now we accept client UUID directly. You can replace with searchable select later */}
      <Input label="Client ID (UUID)" value={client} onChange={(e)=>setClient(e.target.value)} required />
      <Input label="Title" value={title} onChange={(e)=>setTitle(e.target.value)} required />
      <Select
        label="Document Type"
        value={docType}
        onChange={(e)=>setDocType(e.target.value)}
        options={DOC_TYPES}
      />
      <label className="block">
        <span className="block mb-1 text-sm text-gray-600">File</span>
        <input type="file" onChange={(e)=>setFile(e.target.files?.[0] ?? null)} />
      </label>
      <Input label="Notes" value={notes ?? ''} onChange={(e)=>setNotes(e.target.value)} />
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
      </div>
    </form>
  )
}
