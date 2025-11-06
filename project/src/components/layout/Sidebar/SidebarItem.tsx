import React from 'react';
import { NavLink } from 'react-router-dom';
import type { MenuItem } from './types';

export default function SidebarItem({ item }: { item: MenuItem }) {
  if (item.children?.length) {
    return (
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontWeight: 600, opacity: 0.7, margin: '12px 0 6px' }}>{item.label}</div>
        <div style={{ display: 'grid', gap: 6 }}>
          {item.children.map((c) => <SidebarItem key={(c.to || c.label)} item={c} />)}
        </div>
      </div>
    );
  }
  if (!item.to) return <div>{item.label}</div>;
  return (
    <NavLink
      to={item.to}
      style={({ isActive }) => ({
        display: 'block',
        padding: '8px 10px',
        borderRadius: 8,
        textDecoration: 'none',
        color: isActive ? '#0f172a' : '#334155',
        background: isActive ? '#e2e8f0' : 'transparent',
      })}
    >
      {item.label}
    </NavLink>
  );
}
