import React from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getSchedule } from '../api'
import type { ScheduleItemDTO } from '../types'
import { Table } from '../../../components/ui/Table'
import { fmt } from '../../../lib/format'

const Schedule: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useQuery({ queryKey: ['loan-schedule', id], queryFn: ()=> getSchedule(id!) })

  const rows: ScheduleItemDTO[] = data ?? []

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Repayment Schedule</h1>
      {isLoading ? <div>Loading…</div> : (
        <Table<ScheduleItemDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          columns={[
            { key: 'period', header: 'Period' },
            { key: 'due_date', header: 'Due Date' },
            { key: 'principal_due', header: 'Principal', render: (r)=>fmt.money(r.principal_due) },
            { key: 'interest_due', header: 'Interest', render: (r)=>fmt.money(r.interest_due) },
            { key: 'fees_due', header: 'Fees', render: (r)=>fmt.money(r.fees_due) },
            { key: 'penalty_due', header: 'Penalty', render: (r)=>fmt.money(r.penalty_due) },
            { key: 'total_due', header: 'Total Due', render: (r)=>fmt.money(r.total_due) },
            { key: 'total_paid', header: 'Total Paid', render: (r)=>fmt.money(r.total_paid) },
            { key: 'is_paid', header: 'Paid' },
          ]}
        />
      )}
    </div>
  )
}
export default Schedule
