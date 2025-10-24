import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getLoanProduct } from '../api'

const PreviewLoanProduct: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useQuery({ queryKey: ['loanProduct', id], queryFn: ()=>getLoanProduct(id!) })
  if (isLoading || !data) return <div>Loading…</div>

  return (
    <div className="space-y-4">
      <div className="card card-p">
        <h1 className="text-xl font-semibold mb-2">{data.name} <span className="text-gray-500">({data.code})</span></h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div><div className="text-gray-500">Interest Method</div><div>{data.interest_method}</div></div>
          <div><div className="text-gray-500">APY</div><div>{data.interest_rate_apy}</div></div>
          <div><div className="text-gray-500">Period</div><div>{data.period_unit}</div></div>
          <div><div className="text-gray-500">Term</div><div>{data.min_term} - {data.max_term}</div></div>
          <div><div className="text-gray-500">Grace (P/I)</div><div>{data.grace_principal}/{data.grace_interest}</div></div>
          <div><div className="text-gray-500">Day Count</div><div>{data.day_count ?? '-'}</div></div>
          <div className="sm:col-span-3"><div className="text-gray-500">Notes</div><div>{data.notes ?? '-'}</div></div>
        </div>
      </div>

      <div className="card card-p">
        <div className="flex items-center justify-between">
          <div className="font-semibold">Related</div>
          <div className="flex gap-3 text-sm">
            <Link className="underline" to={`/products/loan-products/${data.id}/fees`}>Fees</Link>
            <Link className="underline" to={`/products/loan-products/${data.id}/penalties`}>Penalties</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
export default PreviewLoanProduct
