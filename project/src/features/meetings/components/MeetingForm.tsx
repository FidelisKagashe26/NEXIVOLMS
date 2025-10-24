import React, { useEffect, useMemo, useState } from 'react'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Button } from '../../../components/ui/Button'
import { listGroups } from '../../groups/api'
import type { GroupDTO } from '../../groups/types'
import type { MeetingCreate } from '../types'
import type { Option } from '../../../components/ui/Select'

interface Props {
  initial?: MeetingCreate
  onSubmit(values: MeetingCreate): Promise<void> | void
  submitting?: boolean
}

const defaults: MeetingCreate = {
  group: '' as unknown as string,
  scheduled_at: '',
  location: '',
  notes: '',
}

const MeetingForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<MeetingCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof MeetingCreate>(k: K, val: MeetingCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }))

  const [groups, setGroups] = useState<GroupDTO[]>([])
  useEffect(() => { listGroups({ page: 1 }).then(p=>setGroups(p.results)).catch(()=>setGroups([])) }, [])
  const groupOptions: Option[] = useMemo(() => groups.map(g => ({ value: g.id, label: `${g.code} — ${g.name}` })), [groups])

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(v) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select label="Group" value={v.group} onChange={(e)=>set('group', e.target.value as string)} options={groupOptions}/>
        <Input label="Scheduled At" type="datetime-local" value={v.scheduled_at} onChange={(e)=>set('scheduled_at', e.target.value)} required />
        <Input label="Location" value={v.location ?? ''} onChange={(e)=>set('location', e.target.value)} />
      </div>
      <Input label="Notes" value={v.notes ?? ''} onChange={(e)=>set('notes', e.target.value)} />
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default MeetingForm
