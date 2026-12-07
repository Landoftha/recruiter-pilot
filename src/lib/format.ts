export function formatProcessingTime(ms: number): string {
  if (ms < 1000) {
    return `${Math.max(1, Math.round(ms))}ms`;
  }
  return `${(ms / 1000).toFixed(2)}s`;
}
