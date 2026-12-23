import type { DeactivateDuration, IUser } from "./user.types.ts";

export const DEACTIVATION_DURATIONS_MS: Record<DeactivateDuration, number> = {
  "2-days": 2 * 24 * 60 * 60 * 1000,
  "1-week": 7 * 24 * 60 * 60 * 1000,
  "1-month": 30 * 24 * 60 * 60 * 1000,
  "6-months": 180 * 24 * 60 * 60 * 1000,
};

export const isDeactivationExpired = (
  user: Pick<IUser, "status" | "deactivatedAt" | "deactivateAccountDuration">
): boolean => {
  if (
    user.status !== "deactive" ||
    !user.deactivatedAt ||
    !user.deactivateAccountDuration
  ) {
    return false;
  }

  const duration = DEACTIVATION_DURATIONS_MS[user.deactivateAccountDuration];
  return Date.now() >= user.deactivatedAt.getTime() + duration;
};

export const clearDeactivationFields = {
  deactivateReason: null,
  deactivateAccountDuration: null,
  deactivatedAt: null,
};
