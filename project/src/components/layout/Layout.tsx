import React from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar/Sidebar'
import { Topbar } from './Topbar'
import { Footer } from './Footer'

const Layout: React.FC = () => {
  return (
    <div className="h-full grid" style={{ gridTemplateRows: 'auto 1fr auto', gridTemplateColumns: 'auto 1fr' }}>
      <div className="col-span-2"><Topbar/></div>
      <Sidebar/>
      <main className="p-4 bg-gray-50">
        <div className="container-p">
          <Outlet/>
        </div>
      </main>
      <div className="col-span-2"><Footer/></div>
    </div>
  )
}
export default Layout
