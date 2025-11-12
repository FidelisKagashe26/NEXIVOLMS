import React, { useEffect, useMemo, useState } from 'react';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import type { ClientCreate } from '../types';
import type { Option } from '../../../components/ui/Select';
import { listBranches } from '../../branches/api';
import type { BranchDTO } from '../../branches/types';

const clientTypeOptions: Option[] = [
  { value: 'PERSON', label: 'Person' },
  { value: 'BUSINESS', label: 'Business' },
];

const genderOptions: Option[] = [
  { value: '', label: '—' },
  { value: 'M', label: 'Male' },
  { value: 'F', label: 'Female' },
  { value: 'O', label: 'Other' },
];

const riskOptions: Option[] = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

interface Props {
  initial?: ClientCreate;
  onSubmit(values: ClientCreate): Promise<void> | void;
  submitting?: boolean;
}

const defaults: ClientCreate = {
  client_type: 'PERSON',
  first_name: '',
  last_name: '',
  business_name: '',
  gender: null,
  phone: '',
  email: '',
  nida_id: '',
  tin: '',
  date_of_birth: '',
  monthly_income: '',
  address_line1: '',
  ward: '',
  district: '',
  region: '',
  country: '',
  risk_level: 'LOW',
  is_active: true,
  notes: '',
  branch: null,
};

// helpers
function normalizeResults<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object' && 'results' in payload) {
    const r = (payload as { results?: unknown }).results;
    if (Array.isArray(r)) return r as T[];
  }
  return [];
}

const ClientForm: React.FC<Props> = ({ initial, onSubmit, submitting }) => {
  const [v, setV] = useState<ClientCreate>({ ...defaults, ...(initial ?? {}) });
  const set = <K extends keyof ClientCreate>(k: K, val: ClientCreate[K]) =>
    setV((s) => ({ ...s, [k]: val }));

  // Branch options
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  useEffect(() => {
    (async () => {
      try {
        const p = await listBranches({ page: 1 });
        setBranches(normalizeResults<BranchDTO>(p));
      } catch {
        setBranches([]);
      }
    })();
  }, []);
  const branchOptions: Option[] = useMemo(
    () => [{ value: '', label: '—' }].concat(
      branches.map((b) => ({ value: b.id, label: `${b.code} — ${b.name}` }))
    ),
    [branches]
  );

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); void onSubmit(v); }} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Select
          label="Client Type"
          value={v.client_type}
          onChange={(e)=>set('client_type', e.target.value as ClientCreate['client_type'])}
          options={clientTypeOptions}
        />
        <Select
          label="Gender"
          value={v.gender ?? ''}
          onChange={(e)=>set('gender', (e.target.value || null) as ClientCreate['gender'])}
          options={genderOptions}
        />
        <Select
          label="Risk Level"
          value={v.risk_level}
          onChange={(e)=>set('risk_level', e.target.value as ClientCreate['risk_level'])}
          options={riskOptions}
        />
      </div>

      {v.client_type === 'PERSON' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="First Name" value={v.first_name ?? ''} onChange={(e)=>set('first_name', e.target.value)} />
          <Input label="Last Name" value={v.last_name ?? ''} onChange={(e)=>set('last_name', e.target.value)} />
        </div>
      ) : (
        <Input label="Business Name" value={v.business_name ?? ''} onChange={(e)=>set('business_name', e.target.value)} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input label="Phone" value={v.phone} onChange={(e)=>set('phone', e.target.value)} required />
        <Input label="Email" type="email" value={v.email ?? ''} onChange={(e)=>set('email', e.target.value)} />
        <Select
          label="Branch"
          value={v.branch ?? ''}
          onChange={(e)=>set('branch', (e.target.value || null) as string | null)}
          options={branchOptions}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input label="NIDA ID" value={v.nida_id ?? ''} onChange={(e)=>set('nida_id', e.target.value)} />
        <Input label="TIN" value={v.tin ?? ''} onChange={(e)=>set('tin', e.target.value)} />
        <Input label="Date of Birth" type="date" value={(v.date_of_birth ?? '') || ''} onChange={(e)=>set('date_of_birth', e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input label="Monthly Income" value={v.monthly_income ?? ''} onChange={(e)=>set('monthly_income', e.target.value)} />
        <Input label="Address Line 1" value={v.address_line1 ?? ''} onChange={(e)=>set('address_line1', e.target.value)} />
        <Input label="Ward" value={v.ward ?? ''} onChange={(e)=>set('ward', e.target.value)} />
        <Input label="District" value={v.district ?? ''} onChange={(e)=>set('district', e.target.value)} />
        <Input label="Region" value={v.region ?? ''} onChange={(e)=>set('region', e.target.value)} />
        <Input label="Country" value={v.country ?? ''} onChange={(e)=>set('country', e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={v.is_active} onChange={(e)=>set('is_active', e.target.checked)} />
          Active
        </label>
        <Input label="Notes" value={v.notes ?? ''} onChange={(e)=>set('notes', e.target.value)} />
      </div>

      <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
    </form>
  );
};
export default ClientForm;
