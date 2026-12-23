const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 3;

const buckets = new Map<string, number[]>();

export const rateLimit = (key: string): boolean => {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter(
    (timestamp) => now - timestamp < WINDOW_MS
  );

  if (recent.length >= MAX_REQUESTS) {
    buckets.set(key, recent);
    return false;
  }

  recent.push(now);
  buckets.set(key, recent);
  return true;
};
