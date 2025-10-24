import { create } from 'zustand'

interface SidebarState {
  collapsed: boolean
  toggle(): void
  set(val: boolean): void
}

export const useSidebarStore = create<SidebarState>((set) => ({
  collapsed: false,
  toggle: () => set((s) => ({ collapsed: !s.collapsed })),
  set: (v) => set({ collapsed: v }),
}))
