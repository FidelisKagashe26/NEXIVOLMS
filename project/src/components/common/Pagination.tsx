import React from 'react';

type Props = {
  page: number;
  limit: number;
  total: number;
  onChange: (newPage: number) => void;
};

export default function Pagination({ page, limit, total, onChange }: Props) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const canPrev = page > 1;
  const canNext = page < pages;

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <button disabled={!canPrev} onClick={() => onChange(page - 1)}>Prev</button>
      <span>Page {page} / {pages}</span>
      <button disabled={!canNext} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}
