import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { listHolidays, deleteHoliday } from '../api'
import type { HolidayDTO } from '../types'
import { Table } from '../../../../components/ui/Table'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Button } from '../../../../components/ui/Button'
import { HasPermission } from '../../../../components/guard/HasPermission'

const ListHolidays: React.FC = () => {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['holidays',{page:1}], queryFn: ()=>listHolidays({page:1}) })
  const remove = useMutation({
    mutationFn: (id: string) => deleteHoliday(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['holidays'] }) }
  })

  const rows: HolidayDTO[] = data?.results ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Holidays</h1>
        <HasPermission anyOf={['Products | holiday | Can add holiday']}>
          <Link to="/products/holidays/new"><Button>New Holiday</Button></Link>
        </HasPermission>
      </div>

      {isLoading ? <div>Loading…</div> : (
        <Table<HolidayDTO>
          data={rows}
          getRowKey={(r)=>r.id}
          empty={<EmptyState title="No holidays" action={
            <HasPermission anyOf={['Products | holiday | Can add holiday']}>
              <Link to="/products/holidays/new"><Button>Create holiday</Button></Link>
            </HasPermission>
          }/>}
          columns={[
            { key: 'date', header: 'Date' },
            { key: 'name', header: 'Name' },
            {
              key: 'actions', header: 'Actions', render: (r)=> (
                <div className="flex gap-2">
                  <HasPermission allOf={['Products | holiday | Can change holiday']}>
                    <Link to={`/products/holidays/${r.id}/edit`} className="underline text-sm">Edit</Link>
                  </HasPermission>
                  <HasPermission allOf={['Products | holiday | Can delete holiday']}>
                    <button className="text-red-600 underline text-sm" onClick={()=>remove.mutate(r.id)}>Delete</button>
                  </HasPermission>
                </div>
              )
            }
          ]}
        />
      )}
    </div>
  )
}
export default ListHolidays
