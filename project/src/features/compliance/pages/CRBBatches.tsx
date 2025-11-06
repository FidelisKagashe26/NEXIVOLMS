import React from 'react'
import { Table } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'

const CRBBatches: React.FC = () => {
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">"Compliance \u2014 CRB Batches"</h1>
        <div className="space-x-2">
          <Button>Action</Button>
        </div>
      </header>
      <div className="bg-white rounded-xl shadow p-4">
        <p className="text-gray-600 mb-4">This page is scaffolded. Replace with real content.</p>
        <Table
          columns={[
            {{ header: 'Column A', accessor: 'a' }},
            {{ header: 'Column B', accessor: 'b' }},
            {{ header: 'Column C', accessor: 'c' }}
          ]}
          data={[
            {{ a: 'Row 1', b: 'Value', c: '...' }},
            {{ a: 'Row 2', b: 'Value', c: '...' }}
          ]}
        />
      </div>
    </section>
  )
}
export default CRBBatches
