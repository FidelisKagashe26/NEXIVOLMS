import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import type { MenuItem } from "./types";
import HasPermission from "../../guard/HasPermission";
import { ChevronDown } from "lucide-react";
import { useI18n } from "../../../i18n/useI18n";

type Props = { item: MenuItem; onNavigate?: () => void };

function isDescendantActive(base: string | undefined, pathname: string): boolean {
  if (!base) return false;
  if (base === "/") return pathname === "/";
  return pathname === base || pathname.startsWith(base + "/");
}

export default function SidebarItem({ item, onNavigate }: Props) {
  const loc = useLocation();
  const { t } = useI18n("common");
  const [open, setOpen] = React.useState<boolean>(() => isDescendantActive(item.to, loc.pathname));

  React.useEffect(() => {
    if (isDescendantActive(item.to, loc.pathname)) setOpen(true);
  }, [loc.pathname, item.to]);

  const label = item.i18nKey ? t(item.i18nKey, item.label) : item.label;

  const Leaf = () => {
    if (!item.to) return <div className="px-2 py-1.5">{label}</div>;
    return (
      <NavLink
        to={item.to}
        onClick={onNavigate}
        className={({ isActive }) =>
          [
            "flex items-center gap-2 rounded-md px-2.5 py-2 transition-colors border-l-2",
            "hover:bg-gray-100 dark:hover:bg-white/5",
            isActive
              ? "bg-gray-100 dark:bg-white/10 text-slate-900 dark:text-slate-100 font-medium"
              : "text-slate-700 dark:text-slate-300 border-transparent",
          ].join(" ")
        }
        style={({ isActive }) =>
          isActive ? { borderLeftColor: "var(--color-primary,#4f46e5)" } : undefined
        }
      >
        {item.icon && <span className="shrink-0">{item.icon}</span>}
        <span className="truncate">{label}</span>
      </NavLink>
    );
  };

  if (item.children?.length) {
    const content = (
      <div className="mb-1.5">
        <button
          type="button"
          onClick={() => setOpen((s) => !s)}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-left text-slate-800 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-white/5"
        >
          {item.icon && <span className="shrink-0">{item.icon}</span>}
          <span className="flex-1 truncate">{label}</span>
          <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="mt-1 ml-7 flex flex-col gap-0.5">
            {item.children.map((c) => (
              <SidebarItem key={c.to || c.label} item={c} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </div>
    );
    return item.perm ? <HasPermission anyOf={[item.perm]}>{content}</HasPermission> : content;
  }

  const leaf = <Leaf />;
  return item.perm ? <HasPermission anyOf={[item.perm]}>{leaf}</HasPermission> : leaf;
}
