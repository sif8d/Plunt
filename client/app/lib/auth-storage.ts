import type { UserSummary } from "~/types"

export type StoredAuth = {
  user: UserSummary | null
  accessToken: string | null
  refreshToken: string | null
}

const STORAGE_KEY = "plunt-auth"

export const loadAuth = (): StoredAuth | null => {
  if (typeof window === "undefined") {
    return null
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<StoredAuth>
    if (
      typeof parsed.accessToken !== "string" ||
      typeof parsed.refreshToken !== "string" ||
      !parsed.user ||
      typeof parsed.user !== "object"
    ) {
      return null
    }

    return {
      user: parsed.user as UserSummary,
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
    }
  } catch {
    return null
  }
}

export const saveAuth = (auth: StoredAuth): void => {
  if (typeof window === "undefined") {
    return
  }

  if (!auth.accessToken || !auth.refreshToken || !auth.user) {
    window.localStorage.removeItem(STORAGE_KEY)
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth))
}

export const clearStoredAuth = (): void => {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY)
  }
}
