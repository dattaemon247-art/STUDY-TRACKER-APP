// Small, dependency-free date/time helpers shared across pages.

export function formatMinutes(totalMinutes) {
  const mins = Math.round(Number(totalMinutes) || 0);
  if (mins <= 0) return "0m";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// For <input type="date"> which needs "YYYY-MM-DD".
export function toDateInputValue(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

// For <input type="datetime-local"> which needs "YYYY-MM-DDTHH:mm"
// in LOCAL time (not UTC), otherwise the picker shows the wrong hour.
export function toDateTimeLocalValue(value) {
  const d = value ? new Date(value) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

// Converts a datetime-local input's value back to a full ISO string
// so the backend's `datetime` fields parse it unambiguously.
export function fromDateTimeLocalValue(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function describeRelativeToNow(value) {
  if (!value) return "";
  const diffMs = new Date(value).getTime() - Date.now();
  const diffMins = Math.round(diffMs / 60000);
  const abs = Math.abs(diffMins);

  if (abs < 1) return "right now";

  const units = [
    { limit: 60, div: 1, label: "minute" },
    { limit: 60 * 24, div: 60, label: "hour" },
    { limit: 60 * 24 * 30, div: 60 * 24, label: "day" },
  ];

  for (const u of units) {
    if (abs < u.limit) {
      const n = Math.round(abs / u.div);
      const plural = n === 1 ? "" : "s";
      return diffMins >= 0
        ? `in ${n} ${u.label}${plural}`
        : `${n} ${u.label}${plural} ago`;
    }
  }
  const n = Math.round(abs / (60 * 24 * 30));
  const plural = n === 1 ? "" : "s";
  return diffMins >= 0 ? `in ${n} month${plural}` : `${n} month${plural} ago`;
}

export function minutesBetween(startIso, endIso) {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / 60000));
}
