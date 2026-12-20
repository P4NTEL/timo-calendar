// Calendar logic with no React Native imports, so it can be tested with plain Node.

// Adds an event to a day without changing the original object.
export function addEventToDay(events, day, event) {
  const dayEvents = [...(events[day] ?? []), event];
  dayEvents.sort((a, b) => a.time.localeCompare(b.time));
  return { ...events, [day]: dayEvents };
}

// "09:05" from a Date. Always 24-hour, so events sort correctly.
export function formatTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// Joins a calendar day ("2026-12-20") and a chosen time into one local Date.
// Built from numbers because phones do not all parse date text the same way.
export function reminderDate(day, time) {
  const [year, month, dayOfMonth] = day.split('-').map(Number);
  return new Date(year, month - 1, dayOfMonth, time.getHours(), time.getMinutes());
}

// Reads saved events. Damaged data gives an empty calendar instead of a crash.
export function parseSavedEvents(text) {
  if (!text) return {};
  try {
    const value = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}
