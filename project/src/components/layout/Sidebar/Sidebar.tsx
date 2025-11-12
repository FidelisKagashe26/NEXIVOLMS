import React from "react";
import menu from "./menu";
import SidebarItem from "./SidebarItem";
import HasPermission from "../../guard/HasPermission";

type Props = { onNavigate?: () => void };

export default function Sidebar({ onNavigate }: Props) {
  return (
    <nav className="px-2 py-3 text-[13px] sm:text-sm text-slate-700 dark:text-slate-300">
      {menu.map((m) =>
        m.perm ? (
          <HasPermission anyOf={[m.perm]} key={m.to || m.label}>
            <SidebarItem item={m} onNavigate={onNavigate} />
          </HasPermission>
        ) : (
          <SidebarItem key={m.to || m.label} item={m} onNavigate={onNavigate} />
        ),
      )}
    </nav>
  );
}
