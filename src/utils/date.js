export function parseEventDate(value) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date(value);
}

export function isValidDate(date) {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function daysUntil(value) {
  const date = parseEventDate(value);
  if (!isValidDate(date)) return NaN;
  const eventDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((eventDay - startOfToday()) / 86400000);
}

export function relativeLabel(value) {
  const days = daysUntil(value);
  if (Number.isNaN(days)) return "";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `In ${days} days`;
  return "Past event";
}

export function formatLongDate(value) {
  const date = parseEventDate(value);
  if (!isValidDate(date)) return "Date to be confirmed";
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}