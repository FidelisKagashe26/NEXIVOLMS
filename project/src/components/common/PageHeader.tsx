import React from "react";
import { Link } from "react-router-dom";

type Crumb = { label: string; to?: string };
type Props = {
  title: string;
  subtitle?: string;
  crumbs?: Crumb[]; 
  actions?: React.ReactNode;
};

export default function PageHeader({ title, subtitle, crumbs, actions }: Props) {
  return (
    <div className="mb-3 sm:mb-5">
      {crumbs?.length ? (
        <nav className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-1">
                {i > 0 && <span className="opacity-60">/</span>}
                {c.to ? (
                  <Link className="hover:underline" to={c.to}>{c.label}</Link>
                ) : (
                  <span className="font-medium">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100">{title}</h1>
          {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>

      <hr className="mt-3 border-gray-200 dark:border-gray-800" />
    </div>
  );
}
