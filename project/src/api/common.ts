export type QueryValue = string | number | boolean;
export type QueryParam = QueryValue | ReadonlyArray<QueryValue> | null | undefined;

export function qs(params: Record<string, QueryParam> = {}): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  if (!entries.length) return "";
  const q = new URLSearchParams();
  for (const [k, v] of entries) {
    if (Array.isArray(v)) v.forEach((x) => q.append(k, String(x)));
    else q.append(k, String(v as QueryValue));
  }
  return `?${q.toString()}`;
}

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};
