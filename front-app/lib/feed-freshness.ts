export function formatFeedUpdatedAt(value: string, now = new Date()): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const time = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date).replace(':', ' h ');

  if (date.toDateString() === now.toDateString()) return `Mis à jour à ${time}`;

  const day = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  }).format(date);
  return `Mis à jour le ${day} à ${time}`;
}
