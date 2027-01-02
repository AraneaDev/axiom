/**
 * Map a status string to Tailwind color classes for badges/pills.
 * @param status
 */
export function statusColorClass(status: string): string {
  const s = status.toUpperCase();
  if (s === 'OPEN' || s === 'IN PROGRESS' || s === 'TO DO') return 'bg-info/15 text-info';
  if (s === 'MERGED' || s === 'DONE' || s === 'PUBLISHED') return 'bg-success/15 text-success';
  if (s === 'CLOSED' || s === 'DRAFT') return 'bg-surface-tertiary text-text-secondary';
  return 'bg-surface-tertiary text-text-secondary';
}
