import api from '../../lib/axios';

export type ExportFormat = 'json' | 'excel' | 'pdf';

type ExportParams = { format?: ExportFormat };

function extFor(format?: ExportFormat): string {
  switch (format) {
    case 'excel': return 'xlsx';
    case 'pdf': return 'pdf';
    default: return 'json';
  }
}

export async function exportFull(params: ExportParams = {}) {
  const res = await api.get(`/api/v1/exports/full`, {
    params,
    responseType: 'blob',
  });
  return { blob: res.data as Blob, ext: extFor(params.format) };
}

export async function exportTenant(code: string, params: ExportParams = {}) {
  const res = await api.get(`/api/v1/exports/tenant/${encodeURIComponent(code)}`, {
    params,
    responseType: 'blob',
  });
  return { blob: res.data as Blob, ext: extFor(params.format) };
}

export async function exportGroup(id: string, params: ExportParams = {}) {
  const res = await api.get(`/api/v1/exports/group/${encodeURIComponent(id)}`, {
    params,
    responseType: 'blob',
  });
  return { blob: res.data as Blob, ext: extFor(params.format) };
}

export async function exportClient(id: string, params: ExportParams = {}) {
  const res = await api.get(`/api/v1/exports/client/${encodeURIComponent(id)}`, {
    params,
    responseType: 'blob',
  });
  return { blob: res.data as Blob, ext: extFor(params.format) };
}

/** Import JSON dump (admin-only). Sends JSON body. */
export async function importJsonDump(payload: unknown) {
  const res = await api.post(`/api/v1/exports/import`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data as unknown;
}

/** Import JSON dump (admin-only). Sends multipart file. */
export async function importFileDump(file: File) {
  const fd = new FormData();
  fd.set('file', file);
  const res = await api.post(`/api/v1/exports/import`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data as unknown;
}
