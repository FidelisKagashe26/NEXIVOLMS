// src/features/reports/api.ts
import api from '../../lib/axios';

export type RangeParams = {
  start?: string;   // YYYY-MM-DD
  end?: string;     // YYYY-MM-DD
  group?: 'day' | 'month' | 'branch' | 'product';
};

export type ParParams = {
  as_of?: string;   // YYYY-MM-DD
};

export type VintageParams = {
  as_of?: string;   // YYYY-MM-DD
  from?: string;    // YYYY-MM
  to?: string;      // YYYY-MM
};

export async function getCollectionsReport(params: RangeParams = {}) {
  const { data } = await api.get('/api/v1/reports/collections', { params });
  return data; // backend returns arbitrary object; pages normalize
}

export async function getDisbursementsReport(params: RangeParams = {}) {
  const { data } = await api.get('/api/v1/reports/disbursements', { params });
  return data;
}

export async function getPARReport(params: ParParams = {}) {
  const { data } = await api.get('/api/v1/reports/portfolio/par', { params });
  return data;
}

export async function getVintageReport(params: VintageParams = {}) {
  const { data } = await api.get('/api/v1/reports/vintage', { params });
  return data;
}
