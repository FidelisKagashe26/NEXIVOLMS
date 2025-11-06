// src/components/layout/AppShell.tsx
import React from "react";
import { Link, Outlet, NavLink, useLocation } from "react-router-dom";

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function Crumbs() {
  const loc = useLocation();
  const parts = loc.pathname.split("/").filter(Boolean);
  const acc: { label: string; to: string }[] = [];
  parts.reduce((path, seg) => {
    const to = `${path}/${seg}`;
    acc.push({ label: decodeURIComponent(seg), to });
    return to;
  }, "");
  if (acc.length === 0) return <span className="text-gray-600">Overview</span>;
  return (
    <nav className="text-sm text-gray-600">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link className="hover:underline" to="/">Overview</Link>
        </li>
        {acc.map((c, i) => (
          <li key={c.to} className="flex items-center gap-1">
            <span className="opacity-60">/</span>
            {i === acc.length - 1 ? (
              <span className="font-medium capitalize">{c.label.replace(/-/g, " ")}</span>
            ) : (
              <Link className="hover:underline capitalize" to={c.to}>
                {c.label.replace(/-/g, " ")}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const linkBase =
  "block px-3 py-2 rounded-md transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";
const linkActive = "bg-gray-100 font-medium";
const sectionTitle = "mt-4 px-3 text-[11px] tracking-wide uppercase text-gray-500";

export default function AppShell() {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar (mobile overlay + desktop fixed) */}
      <button
        className="fixed top-3 left-3 z-40 md:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border bg-white shadow"
        aria-label="Toggle menu"
        onClick={() => setOpen((s) => !s)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      <aside
        className={cn(
          "fixed md:static z-30 inset-y-0 left-0 w-64 md:w-60 bg-white border-r md:translate-x-0 transition-transform",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="h-14 border-b flex items-center px-4 font-semibold">LMS</div>
        <nav className="px-2 py-3 text-sm overflow-y-auto h-[calc(100vh-3.5rem)]">
          <NavLink
            to="/"
            end
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Overview
          </NavLink>

          <div className={sectionTitle}>Admin</div>
          <NavLink
            to="/admin/users"
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Users
          </NavLink>
          <NavLink
            to="/admin/roles"
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Roles
          </NavLink>
          <NavLink
            to="/admin/tenants"
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Tenants
          </NavLink>

          <div className={sectionTitle}>Operations</div>
          <NavLink
            to="/branches"
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Branches
          </NavLink>

          <div className={sectionTitle}>Products</div>
          <NavLink
            to="/products/loan-products"
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Loan Products
          </NavLink>
          <NavLink
            to="/products/holidays"
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Holidays
          </NavLink>

          <div className={sectionTitle}>Account</div>
          <NavLink
            to="/account/password"
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Change Password
          </NavLink>
          <NavLink
            to="/auth/logout"
            className={({ isActive }) => cn(linkBase, isActive && linkActive)}
            onClick={() => setOpen(false)}
          >
            Logout
          </NavLink>
        </nav>
      </aside>

      {/* Backdrop (mobile) */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 md:hidden z-20"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      {/* Main */}
      <main className="flex-1 min-w-0 md:ml-0">
        <header className="h-14 bg-white border-b px-4 md:px-6 flex items-center justify-between">
          <Crumbs />
          <div className="text-sm space-x-4">
            <Link to="/account/password" className="underline">Change Password</Link>
            <Link to="/auth/logout" className="underline">Logout</Link>
          </div>
        </header>

        <div className="p-4 md:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
