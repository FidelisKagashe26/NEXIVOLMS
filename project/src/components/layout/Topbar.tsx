import React from 'react';
import { Link } from 'react-router-dom';

export default function Topbar() {
  return (
    <header style={{
      height: 56, borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', padding: '0 16px', position: 'sticky', top: 0, background: '#fff', zIndex: 5
    }}>
      <div style={{ fontWeight: 700 }}>LMS</div>
      <nav style={{ display: 'flex', gap: 12 }}>
        <Link to="/profile">Profile</Link>
        <Link to="/auth/logout">Logout</Link>
      </nav>
    </header>
  );
}
