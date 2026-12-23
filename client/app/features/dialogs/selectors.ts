import type { RootState } from "~/store"

export const selectDialogs = (state: RootState) => state.dialogs

export const selectActiveDialog = (state: RootState) => state.dialogs.dialog

export const selectDialogIsOpen = (state: RootState) => state.dialogs.isOpen

export const selectDialogContext = (state: RootState) => state.dialogs.context
