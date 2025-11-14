import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import type { MenuItem } from "./types";
import HasPermission from "../../guard/HasPermission";
import { ChevronDown } from "lucide-react";
import { useI18n } from "../../../i18n/useI18n";
import { usePermissions } from "@/providers/PermissionsProvider";

type Props = { item: MenuItem; onNavigate?: () => void };

function isDescendantActive(base: string | undefined, pathname: string): boolean {
  if (!base) return false;
  if (base === "/") return pathname === "/";
  return pathname === base || pathname.startsWith(base + "/");
}

export default function SidebarItem({ item, onNavigate }: Props) {
  const loc = useLocation();
  const { t } = useI18n("common");
  const { permissions = [] } = usePermissions();

  const can = React.useCallback(
    (perm?: string) => (!perm ? true : permissions.includes("*") || permissions.includes(perm)),
    [permissions]
  );

  const hasAnyChildren = (item.children?.length ?? 0) > 0;
  const visibleChildren = React.useMemo(
    () => (item.children ?? []).filter((c) => can(c.perm)),
    [item.children, can]
  );

  const label = item.i18nKey ? t(item.i18nKey, item.label) : item.label;

  const branchActive = React.useMemo(
    () =>
      isDescendantActive(item.to, loc.pathname) ||
      visibleChildren.some((c) => isDescendantActive(c.to, loc.pathname)),
    [item.to, visibleChildren, loc.pathname]
  );

  // Default: zimefungwa; zifunguke tu kama uko ndani ya branch au umebonyeza
  const [open, setOpen] = React.useState<boolean>(() => branchActive);
  React.useEffect(() => { if (branchActive) setOpen(true); }, [branchActive]);

  const submenuId = React.useId();

  const Leaf = () => {
    if (!item.to) {
      return (
        <div className="flex items-center gap-2 px-2.5 py-2 rounded-md text-white/90">
          {item.icon && <span className="shrink-0">{item.icon}</span>}
          <span className="truncate">{label}</span>
        </div>
      );
    }
    return (
      <NavLink
        to={item.to}
        onClick={onNavigate}
        className={({ isActive }) =>
          [
            "relative z-20 flex items-center gap-2 rounded-md px-2.5 py-2 border-l-2 transition-colors",
            "text-white/90 hover:bg-white/20 focus:bg-white/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30",
            isActive ? "bg-white/20 font-semibold" : "border-transparent",
          ].join(" ")
        }
        style={({ isActive }) => (isActive ? { borderLeftColor: "var(--color-secondary,#0ea5e9)" } : undefined)}
      >
        {item.icon && <span className="shrink-0">{item.icon}</span>}
        <span className="truncate">{label}</span>
      </NavLink>
    );
  };

  // Kundi lenye watoto
  if (hasAnyChildren) {
    const content = (
      <div className="mb-1.5 relative overflow-visible">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={submenuId}
          onClick={() => setOpen(s => !s)}
          className="relative z-0 w-full cursor-pointer flex items-center gap-2 px-2.5 py-2 rounded-md text-left text-white hover:bg-white/10 focus:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
        >
          {item.icon && <span className="shrink-0">{item.icon}</span>}
          <span className="flex-1 truncate">{label}</span>
          <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {open && visibleChildren.length > 0 && (
          <div
            id={submenuId}
            className="relative z-10 mt-1 ml-7 flex flex-col gap-0.5 pointer-events-auto overflow-visible"
          >
            {visibleChildren.map((c) => (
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
