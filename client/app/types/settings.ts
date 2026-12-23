import type { ID, SelectOption } from "./common"
import type { Country } from "./entities/profile"
import type { Gender } from "./entities/user"
import type { AppIcon } from "./ui/components"

export type ThemeMode = "dark" | "light" | "system"

export type LanguageCode =
  "system" | "ar" | "en" | "zh" | "hi" | "es" | "fr" | "pt" | "ru" | "de"

export type ChangeEmailStep =
  "current-email" | "current-otp" | "new-email" | "new-otp"

export type DeactivateDuration =
  | "2-days"
  | "1-week"
  | "1-month"
  | "6-months"

export type DeactivateReason =
  | "taking-a-break"
  | "privacy-concerns"
  | "screen-time"
  | "mental-health"
  | "harassment"
  | "fresh-start"
  | "other"

export type DeleteAccountReason =
  | "privacy-concerns"
  | "security-concerns"
  | "too-many-accounts"
  | "switching-platform"
  | "not-using-anymore"
  | "other"

export type ReportCategory =
  "spam" | "harassment" | "hate-speech" | "inappropriate-content"

export type SettingOption<TValue extends string = string> =
  SelectOption<TValue> & {
    icon?: AppIcon
  }

export type SettingControlType =
  | "switch"
  | "dropdown"
  | "button"
  | "toggle-group"
  | "input"
  | "textarea"
  | "dialog"

export type BaseSettingControl<TType extends SettingControlType, TValue> = {
  id: string
  label: string
  description?: string
  type: TType
  value: TValue
  disabled?: boolean
}

export type SwitchSetting = BaseSettingControl<"switch", boolean>

export type DropdownSetting<TValue extends string = string> =
  BaseSettingControl<"dropdown", TValue> & {
    options: readonly SettingOption<TValue>[]
  }

export type ToggleGroupSetting<TValue extends string = string> =
  BaseSettingControl<"toggle-group", TValue> & {
    options: readonly SettingOption<TValue>[]
  }

export type ButtonSetting = BaseSettingControl<"button", string | null> & {
  actionLabel: string
  destructive?: boolean
}

export type DialogSetting = BaseSettingControl<"dialog", string | null> & {
  actionLabel: string
  destructive?: boolean
}

export type InputSetting = BaseSettingControl<"input" | "textarea", string> & {
  placeholder?: string
  maxLength?: number
}

export type SettingControl =
  | SwitchSetting
  | DropdownSetting
  | ToggleGroupSetting
  | ButtonSetting
  | DialogSetting
  | InputSetting

export type SettingGroup = {
  id: string
  title: string
  description?: string
  controls: SettingControl[]
}

export type GeneralPreferences = {
  theme: ThemeMode
  appLanguage: LanguageCode
}

export type ProfilePreferences = {
  displayName: string
  username: string
  bio: string
  gender: Gender | null
  country: Country | null
}

export type NotificationPreferences = {
  enableNotifications: boolean
  likes: boolean
  dislikes: boolean
  comments: boolean
  shares: boolean
  saves: boolean
  messages: boolean
  newFollower: boolean
  unfollowings: boolean
  requestConfirmations: boolean
  logins: boolean
}

export type PrivacyPreferences = {
  privateAccount: boolean
  autoFollowingBack: boolean
  postsMentions: boolean
  commentsMentions: boolean
  hideAccountCreationDate: boolean
  hideAccountLocation: boolean
  hideUsernameChangesNumber: boolean
  hideComments: boolean
  hideSaves: boolean
  hideFollowers: boolean
  hideFollowings: boolean
  hideAge: boolean
  hideGender: boolean
  mutedAccountIds: ID[]
  blockedAccountIds: ID[]
}

export type MessagesPreferences = {
  activeStatus: boolean
  readReceipts: boolean
  typingIndicator: boolean
  autoDownload: boolean
  saveToGallery: boolean
  uploadWithHighQuality: boolean
}

export type ActiveSession = {
  id: ID
  device: string
  location: string
  lastActiveAt: string
  isCurrent: boolean
}

export type SecurityPreferences = {
  emailAddress: string | null
  passwordLastChangedAt: string | null
  activeSessions: ActiveSession[]
}

export type StorageUsage = {
  usedMb: number
  totalMb: number
}

export type DataPreferences = {
  storageUsage: StorageUsage
  cookiePreferencesConfigured: boolean
}

export type SettingsPreferences = {
  general: GeneralPreferences
  profile: ProfilePreferences
  notifications: NotificationPreferences
  privacy: PrivacyPreferences
  messages: MessagesPreferences
  security: SecurityPreferences
  data: DataPreferences
}
