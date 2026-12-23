export const REPORT_REASONS = [
  "spam",
  "harassment",
  "hate-speech",
  "scam",
  "inappropriate-content",
  "impersonation",
  "other",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];
