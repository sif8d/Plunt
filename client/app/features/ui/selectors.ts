import type { RootState } from "~/store"

export const selectUi = (state: RootState) => state.ui

export const selectSidebarCollapsed = (state: RootState) =>
  state.ui.sidebarCollapsed

export const selectMobileSidebarOpen = (state: RootState) =>
  state.ui.mobileSidebarOpen
