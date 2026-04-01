export const startContainerCleanupWorker = (): NodeJS.Timeout => {
  return setInterval(() => {
    // Placeholder cleanup hook for stale project containers.
  }, 60_000);
};
