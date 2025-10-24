import React from 'react'
import { MENU } from './menu'
import { SidebarItem } from './SidebarItem'
import { useSidebar } from '../../../hooks/useSidebar'

export const Sidebar: React.FC = () => {
  const { collapsed, toggle } = useSidebar()
  return (
    <aside className="h-full border-r bg-white" style={{ width: collapsed ? 64 : 'var(--sidebar-w)' }}>
      <div className="p-3 border-b flex items-center justify-between">
        <div className="font-bold">{collapsed ? 'LM' : 'LoanMgr'}</div>
        <button className="text-sm text-gray-500" onClick={toggle}>{collapsed ? '»' : '«'}</button>
      </div>
      <nav className="p-3 space-y-1">
        {MENU.map((item) => <SidebarItem key={item.label} item={item} />)}
      </nav>
    </aside>
  )
}
