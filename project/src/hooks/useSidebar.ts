import { useSidebarStore } from '../app/store'

export function useSidebar() {
  const collapsed = useSidebarStore((s) => s.collapsed)
  const toggle = useSidebarStore((s) => s.toggle)
  const set = useSidebarStore((s) => s.set)
  return { collapsed, toggle, set }
}
