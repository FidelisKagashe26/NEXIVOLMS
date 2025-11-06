import React from 'react';
import menu from './menu';
import SidebarItem from './SidebarItem';

export default function Sidebar() {
  return (
    <aside style={{
      width: 250, padding: 12, borderRight: '1px solid #eee', height: '100vh', position: 'sticky', top: 0,
      overflowY: 'auto', background: '#fafafa'
    }}>
      {menu.map((m) => <SidebarItem key={(m.to || m.label)} item={m} />)}
    </aside>
  );
}
