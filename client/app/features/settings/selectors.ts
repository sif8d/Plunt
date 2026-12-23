import type { RootState } from "~/store"

export const selectSettings = (state: RootState) => state.settings

export const selectPreferences = (state: RootState) =>
  state.settings.preferences

export const selectTheme = (state: RootState) =>
  state.settings.preferences?.general.theme ?? "system"

export const selectAppLanguage = (state: RootState) =>
  state.settings.preferences?.general.appLanguage ?? "system"

export const selectSettingsStatus = (state: RootState) => state.settings.status

export const selectSettingsError = (state: RootState) => state.settings.error

export const selectLastSavedAt = (state: RootState) =>
  state.settings.lastSavedAt
