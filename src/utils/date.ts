/* Date helpers — the site displays and accepts dates as DD/MM/YYYY. */

const pad = (n: number) => String(n).padStart(2, "0");

/** Date → "DD/MM/YYYY" */
export const formatDMY = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

/** "DD/MM/YYYY" → Date (local midnight), or null if incomplete / not a real calendar date. */
export function parseDMY(value: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!m) return null;
  const [day, month, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day ? d : null;
}

/** "YYYY-MM-DD" (native date input) → "DD/MM/YYYY" */
export const isoToDMY = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : "";
};

/** "DD/MM/YYYY" → "YYYY-MM-DD" (for native date input), or "" if invalid. */
export const dmyToISO = (value: string) => {
  const d = parseDMY(value);
  return d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "";
};

/** Typing mask: keeps digits only and inserts slashes → "DD/MM/YYYY". */
export const maskDMY = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join("/");
};

/** Local midnight `days` from today. */
export const daysFromToday = (days: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
};
