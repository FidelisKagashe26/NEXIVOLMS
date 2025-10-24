import React, { useEffect, useState } from 'react';
import { api } from '../../api/http';
import type { LoanProduct, InterestMethodEnum, PeriodUnitEnum, DayCountEnum } from '../../types/product';
import { useNavigate, useParams } from 'react-router-dom';

type Upsert = {
  name: string;
  code: string;
  interest_method: InterestMethodEnum;
  interest_rate_apy: string;
  period_unit: PeriodUnitEnum;
  min_term?: number;
  max_term?: number;
  grace_principal?: number;
  grace_interest?: number;
  day_count: DayCountEnum;
  notes?: string;
};

const interestMethods: InterestMethodEnum[] = ['FLAT', 'REDUCING'];
const periodUnits: PeriodUnitEnum[] = ['WEEK', 'MONTH'];
const dayCounts: DayCountEnum[] = ['ACTUAL_365', '30_360'];

export default function LoanProductFormPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState<Upsert>({
    name: '',
    code: '',
    interest_method: 'REDUCING',
    interest_rate_apy: '0.24',
    period_unit: 'MONTH',
    min_term: 1,
    max_term: 12,
    grace_principal: 0,
    grace_interest: 0,
    day_count: 'ACTUAL_365',
    notes: '',
  });

  useEffect(() => {
    const load = async () => {
      if (!isNew) {
        setLoading(true); setErr(null);
        try {
          const data = await api<LoanProduct>(`/api/v1/products/loan-products/${id}/`);
          setForm({
            name: data.name,
            code: data.code,
            interest_method: data.interest_method,
            interest_rate_apy: data.interest_rate_apy,
            period_unit: data.period_unit,
            min_term: data.min_term,
            max_term: data.max_term,
            grace_principal: data.grace_principal,
            grace_interest: data.grace_interest,
            day_count: data.day_count,
            notes: data.notes || '',
          });
        } catch (e: any) {
          setErr(e?.message || 'Failed to load');
        } finally { setLoading(false); }
      }
    };
    load();
  }, [id, isNew]);

  const save = async () => {
    setLoading(true); setErr(null);
    try {
      if (isNew) {
        await api<LoanProduct>(`/api/v1/products/loan-products/`, { method: 'POST', body: form });
      } else {
        await api<LoanProduct>(`/api/v1/products/loan-products/${id}/`, { method: 'PUT', body: form });
      }
      navigate('/products/loan-products');
    } catch (e: any) {
      const payload = e?.payload;
      const detail = payload && typeof payload === 'object' ? JSON.stringify(payload) : (e?.message || 'Save failed');
      setErr(detail);
    } finally { setLoading(false); }
  };

  const set = (k: keyof Upsert, v: any) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div style={{ padding: 16, maxWidth: 800 }}>
      <h1>{isNew ? 'New' : 'Edit'} Loan Product</h1>

      {loading && <p>Loading...</p>}
      {err && <p style={{ color: 'crimson', whiteSpace: 'pre-wrap' }}>{err}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <label>
          <div>Name *</div>
          <input value={form.name} onChange={e => set('name', e.target.value)} required />
        </label>
        <label>
          <div>Code *</div>
          <input value={form.code} onChange={e => set('code', e.target.value)} required pattern="^[-a-zA-Z0-9_]+$" />
        </label>

        <label>
          <div>Interest Method *</div>
          <select value={form.interest_method} onChange={e => set('interest_method', e.target.value as any)}>
            {interestMethods.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label>
          <div>Interest Rate (APY, decimal) *</div>
          <input value={form.interest_rate_apy} onChange={e => set('interest_rate_apy', e.target.value)} placeholder="e.g. 0.24 for 24%" />
        </label>

        <label>
          <div>Period Unit *</div>
          <select value={form.period_unit} onChange={e => set('period_unit', e.target.value as any)}>
            {periodUnits.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </label>
        <label>
          <div>Day Count *</div>
          <select value={form.day_count} onChange={e => set('day_count', e.target.value as any)}>
            {dayCounts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>

        <label>
          <div>Min Term</div>
          <input type="number" min={0} value={form.min_term ?? ''} onChange={e => set('min_term', e.target.value === '' ? undefined : Number(e.target.value))} />
        </label>
        <label>
          <div>Max Term</div>
          <input type="number" min={0} value={form.max_term ?? ''} onChange={e => set('max_term', e.target.value === '' ? undefined : Number(e.target.value))} />
        </label>

        <label>
          <div>Grace Principal</div>
          <input type="number" min={0} value={form.grace_principal ?? ''} onChange={e => set('grace_principal', e.target.value === '' ? undefined : Number(e.target.value))} />
        </label>
        <label>
          <div>Grace Interest</div>
          <input type="number" min={0} value={form.grace_interest ?? ''} onChange={e => set('grace_interest', e.target.value === '' ? undefined : Number(e.target.value))} />
        </label>

        <label style={{ gridColumn: '1 / -1' }}>
          <div>Notes</div>
          <textarea rows={4} value={form.notes || ''} onChange={e => set('notes', e.target.value)} />
        </label>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button onClick={save} disabled={loading}>{isNew ? 'Create' : 'Save Changes'}</button>
        <button onClick={() => navigate('/products/loan-products')}>Cancel</button>
      </div>
    </div>
  );
}
