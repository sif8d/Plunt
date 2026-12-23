import type { DeactivateDuration } from "~/types"

export const DEACTIVATION_DURATION_MS: Record<DeactivateDuration, number> = {
  "2-days": 2 * 24 * 60 * 60 * 1000,
  "1-week": 7 * 24 * 60 * 60 * 1000,
  "1-month": 30 * 24 * 60 * 60 * 1000,
  "6-months": 180 * 24 * 60 * 60 * 1000,
}

export const DEACTIVATION_DURATION_LABELS: Record<DeactivateDuration, string> = {
  "2-days": "2 days",
  "1-week": "1 week",
  "1-month": "1 month",
  "6-months": "6 months",
}

export type DeactivationInfo = {
  deactivatedAt: string
  duration: DeactivateDuration
  reason?: string
}

const STORAGE_KEY = "plunt-deactivation"

export function isDeactivateDuration(
  value: unknown
): value is DeactivateDuration {
  return typeof value === "string" && value in DEACTIVATION_DURATION_MS
}

export function saveDeactivationInfo(info: DeactivationInfo): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(info))
  } catch {
    // Ignore storage failures.
  }
}

export function loadDeactivationInfo(): DeactivationInfo | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<DeactivationInfo>
    if (
      typeof parsed.deactivatedAt !== "string" ||
      Number.isNaN(new Date(parsed.deactivatedAt).getTime()) ||
      !isDeactivateDuration(parsed.duration)
    ) {
      return null
    }
    return {
      deactivatedAt: parsed.deactivatedAt,
      duration: parsed.duration,
      ...(typeof parsed.reason === "string" ? { reason: parsed.reason } : {}),
    }
  } catch {
    return null
  }
}

export function clearDeactivationInfo(): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage failures.
  }
}

export function getReactivationDate(info: DeactivationInfo): Date {
  return new Date(
    new Date(info.deactivatedAt).getTime() +
      DEACTIVATION_DURATION_MS[info.duration]
  )
}
