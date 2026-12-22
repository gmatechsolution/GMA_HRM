import { today } from "./format.js";
export const usedDays = (db, e, t) =>
  db["Leave requests"].filter((l) => l.Employee === e && l["Leave type"] === t && l.Status !== "Rejected" && l.From.slice(0, 4) === today.slice(0, 4)).reduce((a, l) => a + l.Days, 0);

// Counts working days only: Sundays and listed holidays are not leave days.
export const leaveDays = (from, to, holidays) => {
  const off = new Set(holidays.map((h) => h.Date));
  let n = 0;
  for (const d = new Date(from + "T00:00:00"); d <= new Date(to + "T00:00:00"); d.setDate(d.getDate() + 1))
    if (d.getDay() !== 0 && !off.has(d.toLocaleDateString("en-CA"))) n++;
  return n;
};
