import React from 'react';

type Props = { page: number; limit: number; total: number; onPage: (p: number) => void; };
export default function Pagination({ page, limit, total, onPage }: Props) {
  const pages = Math.max(1, Math.ceil(total / Math.max(1, limit)));
  const canPrev = page > 1;
  const canNext = page < pages;

  return (
    <div className="flex items-center justify-between text-sm">
      <div>Page {page} of {pages} • {total} items</div>
      <div className="flex gap-2">
        <button className="px-3 py-1 border rounded disabled:opacity-50" disabled={!canPrev} onClick={() => onPage(page - 1)}>Prev</button>
        <button className="px-3 py-1 border rounded disabled:opacity-50" disabled={!canNext} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}
