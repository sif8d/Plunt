import { purgeExpiredDeletions } from "./deletion.ts";

// How often to look for accounts whose 48h deletion window has passed.
const SWEEP_INTERVAL_MS = 60 * 60 * 1000; // hourly

let timer: ReturnType<typeof setInterval> | null = null;
let isRunning = false;

const sweep = async () => {
  // Prevents overlapping sweeps if one takes longer than the interval.
  if (isRunning) {
    return;
  }

  isRunning = true;

  try {
    const purged = await purgeExpiredDeletions();

    if (purged > 0) {
      console.log(`[deletion-scheduler] Purged ${purged} expired account(s).`);
    }
  } catch (error) {
    console.error("[deletion-scheduler] Sweep failed:", error);
  } finally {
    isRunning = false;
  }
};

export const startDeletionScheduler = () => {
  if (timer) {
    return;
  }

  // Run once at startup so a restart doesn't leave expired accounts waiting
  // for the next interval.
  void sweep();

  timer = setInterval(() => {
    void sweep();
  }, SWEEP_INTERVAL_MS);

  // Don't keep the process alive just for the timer.
  timer.unref?.();

  console.log(
    `[deletion-scheduler] Started (every ${SWEEP_INTERVAL_MS / 60_000} min).`
  );
};

export const stopDeletionScheduler = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};
