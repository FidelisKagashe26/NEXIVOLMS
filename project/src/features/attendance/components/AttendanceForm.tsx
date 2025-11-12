import React, { useEffect, useMemo, useState } from 'react';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { listMeetings } from '../../meetings/api';
import { listClients } from '../../clients/api';
import type { MeetingDTO } from '../../meetings/types';
import type { ClientDTO } from '../../clients/types';
import type { AttendanceCreate, AttendanceStatus } from '../types';
import type { Option } from '../../../components/ui/Select';
import type { UUID } from '../../../types/common';

const statusOptions: Option[] = [
  { value: 'present', label: 'Present' },
  { value: 'absent',  label: 'Absent' },
  { value: 'late',    label: 'Late' },
  { value: 'excused', label: 'Excused' },
];

interface Props {
  initial?: AttendanceCreate;
  onSubmit(values: AttendanceCreate): Promise<void> | void;
  submitting?: boolean;
}

// ---- helpers (no `any`) ----
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
function normalizeResults<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (isObject(payload) && 'results' in payload) {
    const r = (payload as { results?: unknown }).results;
    if (Array.isArray(r)) return r as T[];
  }
  return [];
}
// ----------------------------

const defaults: AttendanceCreate = {
  meeting: '' as unknown as UUID,
  client: '' as unknown as UUID,
  status: 'present',
  remark: '',
};

const AttendanceForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<AttendanceCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof AttendanceCreate>(k: K, val: AttendanceCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  const [meetings, setMeetings] = useState<MeetingDTO[]>([]);
  const [clients, setClients] = useState<ClientDTO[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const mp = await listMeetings({ page: 1 });
        setMeetings(normalizeResults<MeetingDTO>(mp));
      } catch {
        setMeetings([]);
      }
      try {
        const cp = await listClients({ page: 1 });
        setClients(normalizeResults<ClientDTO>(cp));
      } catch {
        setClients([]);
      }
    })();
  }, []);

  const meetingOptions: Option[] = useMemo(
    () => meetings.map((m) => ({ value: m.id, label: `${m.group} — ${m.scheduled_at}` })),
    [meetings]
  );

  const clientOptions: Option[] = useMemo(
    () =>
      clients.map((c) => ({
        value: c.id,
        label:
          c.client_type === 'PERSON'
            ? [c.first_name ?? '', c.last_name ?? ''].filter(Boolean).join(' ')
            : (c.business_name ?? c.phone),
      })),
    [clients]
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSubmit(v);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Select
          label="Meeting"
          value={v.meeting as unknown as string}
          onChange={(e) => set('meeting', e.target.value as UUID)}
          options={meetingOptions}
          required
        />
        <Select
          label="Client"
          value={v.client as unknown as string}
          onChange={(e) => set('client', e.target.value as UUID)}
          options={clientOptions}
          required
        />
        <Select
          label="Status"
          value={v.status as AttendanceStatus}
          onChange={(e) => set('status', e.target.value as AttendanceStatus)}
          options={statusOptions}
          required
        />
        <Input
          label="Remark"
          value={v.remark ?? ''}
          onChange={(e) => set('remark', e.target.value)}
        />
      </div>

      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving…' : 'Save'}
      </Button>
    </form>
  );
};

export default AttendanceForm;
