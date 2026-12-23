import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { DialogContext, DialogName, DialogState } from "~/types"

type OpenDialogPayload = {
  dialog: DialogName
  context?: DialogContext | null
}

type SetDialogOpenPayload = OpenDialogPayload & {
  isOpen: boolean
}

const initialState: DialogState = {
  dialog: null,
  isOpen: false,
  context: null,
}

const dialogSlice = createSlice({
  name: "dialogs",
  initialState,
  reducers: {
    openDialog(state, action: PayloadAction<OpenDialogPayload>) {
      state.dialog = action.payload.dialog
      state.isOpen = true
      state.context = action.payload.context ?? null
    },
    closeDialog(state) {
      state.dialog = null
      state.isOpen = false
      state.context = null
    },
    setDialogOpen(state, action: PayloadAction<SetDialogOpenPayload>) {
      if (action.payload.isOpen) {
        state.dialog = action.payload.dialog
        state.isOpen = true
        state.context = action.payload.context ?? null
        return
      }

      if (state.dialog === action.payload.dialog) {
        state.dialog = null
        state.isOpen = false
        state.context = null
      }
    },
    toggleDialog(state, action: PayloadAction<OpenDialogPayload>) {
      if (state.isOpen && state.dialog === action.payload.dialog) {
        state.dialog = null
        state.isOpen = false
        state.context = null
        return
      }

      state.dialog = action.payload.dialog
      state.isOpen = true
      state.context = action.payload.context ?? null
    },
  },
})

export const { openDialog, closeDialog, setDialogOpen, toggleDialog } =
  dialogSlice.actions

export default dialogSlice.reducer
