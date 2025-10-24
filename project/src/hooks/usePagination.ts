import { useMemo, useState } from 'react'

export function usePagination(initialPage = 1, initialPageSize = 20) {
  const [page, setPage] = useState<number>(initialPage)
  const [pageSize, setPageSize] = useState<number>(initialPageSize)

  const offset = useMemo(() => (page - 1) * pageSize, [page, pageSize])
  return { page, pageSize, setPage, setPageSize, offset }
}
