import React from 'react'

const Overview: React.FC = () => {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="card card-p">
        <div className="text-sm text-gray-500">Welcome</div>
        <div className="text-lg font-semibold">Dashboard</div>
      </div>
      <div className="card card-p">
        <div className="text-sm text-gray-500">Quick Links</div>
        <ul className="list-disc pl-5">
          <li>Users</li>
          <li>Loans</li>
          <li>Reports</li>
        </ul>
      </div>
      <div className="card card-p">
        <div className="text-sm text-gray-500">Status</div>
        <div>All systems nominal.</div>
      </div>
    </div>
  )
}
export default Overview
