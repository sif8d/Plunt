import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { UiState } from "~/types"

const initialState: UiState = {
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
}

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed
    },
    setMobileSidebarOpen(state, action: PayloadAction<boolean>) {
      state.mobileSidebarOpen = action.payload
    },
  },
})

export const { setSidebarCollapsed, toggleSidebar, setMobileSidebarOpen } =
  uiSlice.actions

export default uiSlice.reducer
