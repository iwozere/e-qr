/**
 * Converts a datetime-local value ("YYYY-MM-DDTHH:mm" or "…:ss"), which is in
 * the user's own time zone, to an iCalendar UTC timestamp ("YYYYMMDDTHHMMSSZ").
 */
export function toICalUtc(localDateTime: string): string {
  return new Date(localDateTime).toISOString().replace(/[-:]|\.\d+/g, '');
}
