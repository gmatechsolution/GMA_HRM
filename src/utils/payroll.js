export const months = () =>
  Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return d.toLocaleDateString("en-CA").slice(0, 7); });
export function calcPay(attendance, e, m) {
  const [y, mo] = m.split("-").map(Number), dim = new Date(y, mo, 0).getDate();
  const a = attendance.filter((x) => x.Employee === e.Name && x.Date.startsWith(m));
  const lop = a.filter((x) => x.Status === "Absent").length + 0.5 * a.filter((x) => x.Status === "Half day").length;
  const g = e.Salary, pf = Math.round(g * 0.5 * 0.12), pt = g > 15000 ? 200 : 0, ded = Math.round((g / dim) * lop);
  return { Month: m, Employee: e.Name, Gross: g, "LOP days": lop, Deduction: ded, PF: pf, PT: pt, Net: g - ded - pf - pt };
}
