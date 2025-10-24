import React, { useEffect, useMemo, useState } from 'react'
import { Select } from '../../../components/ui/Select'
import { Button } from '../../../components/ui/Button'
import { listMeetings } from '../../meetings/api'
import { listClients } from '../../clients/api'
import type { MeetingDTO } from '../../meetings/types'
import type { ClientDTO } from '../../clients/types'
import type { AttendanceCreate, AttendanceStatus } from '../types'
import type { Option } from '../../../components/ui/Select'
import { Input } from '../../../components/ui/Input'

const statusOptions: Option[] = [
  { value: 'PRESENT', label: 'Present' },
  { value: 'ABSENT', label: 'Absent' },
  { value: 'EXCUSED', label: 'Excused' },
  { value: 'LATE', label: 'Late' },
]

interface Props {
  initial?: AttendanceCreate
  onSubmit(values: AttendanceCreate): Promise<void> | void
  submitting?: boolean
}

const defaults: AttendanceCreate = {
  meeting: '' as unknown as string,
  client: '' as unknown as string,
  status: 'PRESENT',
  remark: '',
}

const AttendanceForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<AttendanceCreate>({ ...defaults, ...(initial ?? {}) })
  const set = <K extends keyof AttendanceCreate>(k: K, val: AttendanceCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }))

  const [meetings, setMeetings] = useState<MeetingDTO[]>([])
  const [clients, setClients] = useState<ClientDTO[]>([])
  useEffect(() => {
    listMeetings({ page: 1 }).then(p=>setMeetings(p.results)).catch(()=>setMeetings([]))
    listClients({ page: 1 }).then(p=>setClients(p.results)).catch(()=>setClients([]))
  }, [])
  const meetingOptions: Option[] = useMemo(() => meetings.map(m => ({ value: m.id, label: `${m.group} — ${m.scheduled_at}` })), [meetings])
  const clientOptions: Option[] = useMemo(() => clients.map(c => ({
      value: c.id,
      label: c.client_type === 'PERSON' ? [c.first_name ?? '', c.last_name ?? ''].filter(Boolean).join(' ') : (c.business_name ?? c.phone)
    })), [clients])

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(v) }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Select label="Meeting" value={v.meeting} onChange={(e)=>set('meeting', e.target.value as string)} options={meetingOptions}/>
        <Select label="Client" value={v.client} onChange={(e)=>set('client', e.target.value as string)} options={clientOptions}/>
        <Select label="Status" value={v.status as AttendanceStatus} onChange={(e)=>set('status', e.target.value as AttendanceStatus)} options={statusOptions}/>
        <Input label="Remark" value={v.remark ?? ''} onChange={(e)=>set('remark', e.target.value)} />
      </div>
      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  )
}
export default AttendanceForm
