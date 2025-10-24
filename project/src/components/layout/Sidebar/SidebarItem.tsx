import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { MenuItem } from './types'
import { usePermissions } from '../../../hooks/usePermissions'

interface Props { item: MenuItem }
export const SidebarItem: React.FC<Props> = ({ item }) => {
  const { hasAll } = usePermissions()
  const location = useLocation()
  const [open, setOpen] = useState<boolean>(false)

  if (item.required && !hasAll(item.required)) return null

  if (item.children?.length) {
    return (
      <div>
        <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 font-medium"
                onClick={() => setOpen((o) => !o)}>
          {item.label}
        </button>
        {open && (
          <div className="ml-2 mt-1 space-y-1">
            {item.children.map((c) => <SidebarItem key={c.label} item={c} />)}
          </div>
        )}
      </div>
    )
  }

  const active = item.path && location.pathname === item.path

  return (
    <Link to={item.path ?? '#'} className={`block px-3 py-2 rounded-lg hover:bg-gray-100 ${active ? 'bg-gray-100 font-semibold' : ''}`}>
      {item.label}
    </Link>
  )
}
