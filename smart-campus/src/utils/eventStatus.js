export function getEventStatus(dateStr, timeStr, durationMinutes = 120) {
  const start = new Date(`${dateStr}T${timeStr}:00`).getTime();
  const end = start + durationMinutes * 60 * 1000;
  const now = Date.now();

  if (now < start) return "UPCOMING";
  if (now >= start && now <= end) return "ONGOING";
  return "COMPLETED";
}
