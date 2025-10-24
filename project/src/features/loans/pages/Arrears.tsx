import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { listArrears } from '../api'
import type { LoanDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { fmt } from '../../../lib/format'

const Arrears: React.FC = () => {
  const { data, isLoading } = useQuery({ queryKey: ['loans-arrears',{page:1}], queryFn: ()=>listArrears({page:1}) })
  const rows: LoanDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Loans in Arrears</h1>
      {isLoading ? <div>Loading…</div> : (
        <Table<LoanDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'client', header: 'Client' },
            { key: 'group', header: 'Group' },
            { key: 'principal', header: 'Principal', render: (r)=>fmt.money(r.principal) },
            { key: 'term', header: 'Term' },
            { key: 'start_date', header: 'Start' },
          ]}
        />
      )}
    </div>
  )
}
export default Arrears
