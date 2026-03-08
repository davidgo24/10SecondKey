/**
 * Normalize SQLite timestamp to ISO 8601 UTC for correct client parsing.
 * SQLite datetime('now') returns "YYYY-MM-DD HH:MM:SS" in UTC (no Z).
 * JS parses that as local time, causing wrong elapsed calculation in other timezones.
 */
export function toIsoUtc(value: string | null | undefined): string | null {
  if (value == null || value === "") return null;
  // Already ISO with timezone (e.g. from JS toISOString())
  if (value.includes("T") && (value.endsWith("Z") || value.includes("+"))) {
    return value;
  }
  // SQLite format "YYYY-MM-DD HH:MM:SS" - treat as UTC
  const normalized = value.replace(" ", "T");
  return normalized.includes("Z") ? normalized : `${normalized}Z`;
}
