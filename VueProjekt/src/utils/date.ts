// Datum als lokale Zeit im Format YYYY-MM-DDTHH:mm, z. B. 2026-10-09T14:00.
// Wird für das Backend, für <input type="datetime-local"> und für den Chatbot verwendet.
// (toISOString() geht nicht, weil es in UTC umrechnet.)
export function formatLocalDateTime(value: Date): string {
  const pad = (part: number) => String(part).padStart(2, '0')
  return (
    `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}` +
    `T${pad(value.getHours())}:${pad(value.getMinutes())}`
  )
}

// Für Anzeigen: 2026-10-09 14:00
export function formatReadableDateTime(value: Date): string {
  return formatLocalDateTime(value).replace('T', ' ')
}

export function formatWeekday(value: Date): string {
  return value.toLocaleDateString('de-AT', { weekday: 'long' })
}
