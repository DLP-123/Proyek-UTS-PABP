export function formatTanggal(s: string): string {
  const iso = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)
    ? s.replace(" ", "T") + "Z"
    : s;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return s;

  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000); // UTC+7
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(wib.getUTCDate())}/${p(wib.getUTCMonth() + 1)}/${wib.getUTCFullYear()} ${p(
    wib.getUTCHours()
  )}:${p(wib.getUTCMinutes())}`;
}