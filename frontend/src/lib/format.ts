/** "2026-12-15" or an ISO time to "Tue, 15 Dec 2026" */
export function formatDay(value: string): string {
  if (!value) return '—';
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

/** First and last initial, ignoring titles such as "Dr." */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter((w) => !w.endsWith('.'));
  const words = parts.length ? parts : name.trim().split(/\s+/);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
}
