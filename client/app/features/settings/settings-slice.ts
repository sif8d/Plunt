import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type {
  RequestStatus,
  SerializedError,
  SettingsPreferences,
  SettingsState,
} from "~/types"

const initialState: SettingsState = {
  preferences: null,
  status: "idle",
  error: null,
  lastSavedAt: null,
}

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setPreferences(state, action: PayloadAction<SettingsPreferences>) {
      state.preferences = action.payload
    },
    updateGeneral(
      state,
      action: PayloadAction<Partial<SettingsPreferences["general"]>>
    ) {
      if (!state.preferences) {
        return
      }

      state.preferences.general = {
        ...state.preferences.general,
        ...action.payload,
      }
    },
    updateProfile(
      state,
      action: PayloadAction<Partial<SettingsPreferences["profile"]>>
    ) {
      if (!state.preferences) {
        return
      }

      state.preferences.profile = {
        ...state.preferences.profile,
        ...action.payload,
      }
    },
    updateNotifications(
      state,
      action: PayloadAction<Partial<SettingsPreferences["notifications"]>>
    ) {
      if (!state.preferences) {
        return
      }

      state.preferences.notifications = {
        ...state.preferences.notifications,
        ...action.payload,
      }
    },
    updatePrivacy(
      state,
      action: PayloadAction<Partial<SettingsPreferences["privacy"]>>
    ) {
      if (!state.preferences) {
        return
      }

      state.preferences.privacy = {
        ...state.preferences.privacy,
        ...action.payload,
      }
    },
    updateMessages(
      state,
      action: PayloadAction<Partial<SettingsPreferences["messages"]>>
    ) {
      if (!state.preferences) {
        return
      }

      state.preferences.messages = {
        ...state.preferences.messages,
        ...action.payload,
      }
    },
    updateData(
      state,
      action: PayloadAction<Partial<SettingsPreferences["data"]>>
    ) {
      if (!state.preferences) {
        return
      }

      state.preferences.data = {
        ...state.preferences.data,
        ...action.payload,
      }
    },
    setSettingsStatus(state, action: PayloadAction<RequestStatus>) {
      state.status = action.payload
    },
    setSettingsError(state, action: PayloadAction<SerializedError | null>) {
      state.error = action.payload
      state.status = action.payload ? "rejected" : state.status
    },
    markSettingsSaved(state, action: PayloadAction<string>) {
      state.status = "fulfilled"
      state.error = null
      state.lastSavedAt = action.payload
    },
    resetSettings() {
      return initialState
    },
  },
})

export const {
  setPreferences,
  updateGeneral,
  updateProfile,
  updateNotifications,
  updatePrivacy,
  updateMessages,
  updateData,
  setSettingsStatus,
  setSettingsError,
  markSettingsSaved,
  resetSettings,
} = settingsSlice.actions

export default settingsSlice.reducer
