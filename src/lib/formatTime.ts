export function formatElapsed(isoString: string): string {
  const start = new Date(isoString).getTime();
  const now = Date.now();
  let diffMs = now - start;
  // Guard: negative elapsed (timezone bug or future date) → show 0
  if (diffMs < 0) diffMs = 0;
  const minutes = Math.floor(diffMs / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }
  return `${minutes}m ${seconds}s`;
}

/** Format ISO timestamp for display, e.g. "2:45 PM" */
export function formatTimestamp(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** Format for paper log: "3/8 2:45p" */
export function formatLogTime(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  const date = d.toLocaleDateString([], { month: "numeric", day: "numeric" });
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true });
  return `${date} ${time}`;
}
