import { env } from "../../config/env.ts";

export const resolveCorsOrigin = (): true | string[] => {
  if (!env.clientOrigin) {
    return true;
  }

  const origins = env.clientOrigin
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

  return origins.length > 0 ? origins : true;
};
