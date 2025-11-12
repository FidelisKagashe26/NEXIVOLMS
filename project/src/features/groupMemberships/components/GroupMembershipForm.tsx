import React, { useEffect, useMemo, useState } from 'react';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { listGroups } from '../../groups/api';
import { listClients } from '../../clients/api';
import type { GroupDTO } from '../../groups/types';
import type { ClientDTO } from '../../clients/types';
import type { GroupMembershipCreate, GroupRole } from '../types';
import type { Option } from '../../../components/ui/Select';

const roleOptions: Option[] = [
  { value: 'member', label: 'Member' },
  { value: 'chair', label: 'Chair' },
  { value: 'secretary', label: 'Secretary' },
  { value: 'treasurer', label: 'Treasurer' },
];

interface Props {
  initial?: GroupMembershipCreate;
  onSubmit(values: GroupMembershipCreate): Promise<void> | void;
  submitting?: boolean;
}

const defaults: GroupMembershipCreate = {
  role: 'member',
  group: '' as unknown as string,
  client: '' as unknown as string,
};

const GroupMembershipForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<GroupMembershipCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof GroupMembershipCreate>(k: K, val: GroupMembershipCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  // data for selects
  const [groups, setGroups] = useState<GroupDTO[]>([]);
  const [clients, setClients] = useState<ClientDTO[]>([]);

  useEffect(() => {
    listGroups({ page: 1 })
      .then((p) => setGroups(p.results))
      .catch(() => setGroups([]));
    listClients({ page: 1 })
      .then((p) => setClients(p.results))
      .catch(() => setClients([]));
  }, []);

  const groupOptions: Option[] = useMemo(
    () => groups.map((g) => ({ value: g.id, label: `${g.code} — ${g.name}` })),
    [groups]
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select
          label="Group"
          value={v.group}
          onChange={(e) => set('group', e.target.value as string)}
          options={groupOptions}
          required
        />
        <Select
          label="Client"
          value={v.client}
          onChange={(e) => set('client', e.target.value as string)}
          options={clientOptions}
          required
        />
        <Select
          label="Role"
          value={v.role as GroupRole}
          onChange={(e) => set('role', e.target.value as GroupRole)}
          options={roleOptions}
          required
        />
      </div>
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving…' : 'Save'}
      </Button>
    </form>
  );
};

export default GroupMembershipForm;
