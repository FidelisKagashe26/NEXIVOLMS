import React from 'react'

export interface Column<T> {
  key: keyof T | string
  header: string
  render?: (row: T) => React.ReactNode
  className?: string
}

interface TableProps<T> {
  data: T[]
  columns: Column<T>[]
  getRowKey: (row: T) => string
  empty?: React.ReactNode
}

export function Table<T>({ data, columns, getRowKey, empty }: TableProps<T>) {
  if (!data.length) return <>{empty}</>
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-gray-600">
            {columns.map(c => <th key={String(c.key)} className={`px-3 py-2 ${c.className ?? ''}`}>{c.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map(row => (
            <tr key={getRowKey(row)} className="border-t">
              {columns.map(c => (
                <td key={String(c.key)} className={`px-3 py-2 ${c.className ?? ''}`}>
                  {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key as string] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
