import { jsPDF } from "jspdf";
import { applyPlugin } from "jspdf-autotable";

applyPlugin(jsPDF);
import * as XLSX from "xlsx";
import { LOGO } from "../assets/logo.js";
import { today } from "./format.js";

export async function save(filename, blob) {
  const d = window.claude && window.claude.use ? await window.claude.use("downloads") : null;
  if (d) return d.save({ filename, data: blob });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}
export const tableStyle = {
  theme: "striped", margin: { top: 32, bottom: 18 }, headStyles: { fillColor: [124, 58, 237] },
  alternateRowStyles: { fillColor: [244, 242, 254] }, styles: { fontSize: 9, cellPadding: 3 },
};
function frame(doc) {
  const n = doc.getNumberOfPages(), w = doc.internal.pageSize.getWidth(), h = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFillColor(124, 58, 237); doc.rect(0, 0, w, 3, "F");
    doc.addImage(LOGO, "PNG", 14, 8, 14, 14);
    doc.setFontSize(14); doc.setTextColor(124, 58, 237); doc.text("GMA", 32, 15);
    doc.setTextColor(101, 163, 13); doc.text("Tech", 33 + doc.getTextWidth("GMA"), 15);
    doc.setFontSize(9); doc.setTextColor(110); doc.text("HR Management", 32, 20); doc.text(today, w - 14, 15, { align: "right" });
    doc.setDrawColor(220); doc.line(14, 25, w - 14, 25); doc.line(14, h - 14, w - 14, h - 14);
    doc.text("GMA Tech", 14, h - 8); doc.text("Page " + i + " of " + n, w - 14, h - 8, { align: "right" });
  }
}
export function listPdf(title, cols, data) {
  const doc = new jsPDF({ orientation: cols.length > 6 ? "landscape" : "portrait" });
  doc.setFontSize(15); doc.text(title, 14, 35); doc.setFontSize(9); doc.text("Records: " + data.length, 14, 41);
  doc.autoTable({ ...tableStyle, startY: 45, head: [cols], body: data.map((r) => cols.map((c) => String(r[c] ?? ""))) });
  frame(doc);
  return save("GMA-HRM-" + title.replace(/ /g, "-") + ".pdf", doc.output("blob"));
}
export function listExcel(title, cols, data) {
  const w = XLSX.utils.book_new();
  const sh = XLSX.utils.aoa_to_sheet([["GMA Tech - " + title], ["Date", today], [], cols, ...data.map((r) => cols.map((c) => r[c] ?? ""))]);
  sh["!cols"] = cols.map(() => ({ wch: 22 }));
  XLSX.utils.book_append_sheet(w, sh, title.slice(0, 31));
  return save("GMA-HRM-" + title.replace(/ /g, "-") + ".xlsx", new Blob([XLSX.write(w, { type: "array", bookType: "xlsx" })]));
}
const inr = (n) => "Rs. " + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const A = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const B = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = (x) => (x < 20 ? A[x] : B[Math.floor(x / 10)] + (x % 10 ? " " + A[x % 10] : ""));
const three = (x) => (x > 99 ? A[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " : "") : "") + (x % 100 ? two(x % 100) : "");
export const inWords = (v) => {
  const n = Math.round(v);
  if (n === 0) return "Zero";
  const cr = Math.floor(n / 1e7), lk = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1e3) % 100, rest = n % 1000;
  return ((cr ? three(cr) + " Crore " : "") + (lk ? two(lk) + " Lakh " : "") + (th ? two(th) + " Thousand " : "") + (rest ? three(rest) : "")).trim();
};
const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export function buildPayslip(p, e) {
  const doc = new jsPDF();
  const [y, mo] = p.Month.split("-").map(Number), dim = new Date(y, mo, 0).getDate(), id = e ? e.id : 0, code = e ? e.Code : "-";
  const g = p.Gross, basic = g * 0.5, hra = g * 0.25, special = g - basic - hra, totalDed = p.Deduction + p.PF + p.PT;
  const no = "PS/" + p.Month.replace("-", "") + "/" + code;
  // header band
  doc.setFillColor(124, 58, 237); doc.rect(0, 0, 210, 40, "F");
  doc.setFillColor(132, 204, 22); doc.rect(0, 40, 210, 2, "F");
  doc.setFillColor(255, 255, 255); doc.roundedRect(13, 8, 24, 24, 4, 4, "F");
  doc.addImage(LOGO, "PNG", 14, 9, 22, 22);
  doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(21); doc.text("GMA Tech Solution", 42, 20);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.5);
  doc.text("Madurai, Tamil Nadu, India", 42, 27); doc.text("GSTIN: 33AAACG0000A1Z5 (demo number)", 42, 32);
  doc.setFont("helvetica", "bold"); doc.setFontSize(19); doc.text("PAYSLIP", 196, 18, { align: "right" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(9);
  doc.text("Payslip No: " + no, 196, 26, { align: "right" }); doc.text("Generated on: " + fmtDate(today), 196, 32, { align: "right" });
  // title
  doc.setTextColor(30); doc.setFont("helvetica", "bold"); doc.setFontSize(13);
  doc.text("Salary slip for " + new Date(y, mo - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" }), 14, 54);
  // employee box
  doc.setDrawColor(220, 214, 250); doc.setFillColor(250, 249, 255); doc.roundedRect(14, 59, 182, 48, 3, 3, "FD");
  const rows = [
    ["Employee name", p.Employee, "Employee code", code],
    ["Designation", e ? e.Designation : "-", "Department", e ? e.Department : "-"],
    ["Date of joining", e ? fmtDate(e.Joining) : "-", "Pay period", "01 - " + String(dim).padStart(2, "0") + " " + new Date(y, mo - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "numeric" })],
    ["PAN (demo)", "GMAPK" + String(1000 + ((id * 37) % 9000)) + "A", "UAN (demo)", "1000" + String(10000000 + id * 7919).slice(-8)],
    ["Bank A/C (demo)", "XXXXXXXX" + String(1000 + ((id * 53) % 9000)), "Paid days / LOP", (dim - p["LOP days"]) + " / " + p["LOP days"]],
  ];
  doc.setFontSize(9);
  rows.forEach((r, i) => {
    const yy = 66 + i * 8.6;
    doc.setFont("helvetica", "normal"); doc.setTextColor(110); doc.text(r[0], 18, yy); doc.text(r[2], 108, yy);
    doc.setFont("helvetica", "bold"); doc.setTextColor(30); doc.text(String(r[1]), 52, yy); doc.text(String(r[3]), 142, yy);
  });
  // earnings and deductions
  const common = { theme: "grid", startY: 114, styles: { fontSize: 9.5, cellPadding: 3, lineColor: [225, 220, 245] }, headStyles: { fillColor: [124, 58, 237] }, footStyles: { fillColor: [240, 233, 254], textColor: 30, fontStyle: "bold" }, didParseCell: (d) => { if (d.column.index === 1) d.cell.styles.halign = "right"; } };
  doc.autoTable({ ...common, margin: { left: 14, right: 107 }, head: [["Earnings", "Amount"]], body: [["Basic salary", inr(basic)], ["House rent allowance", inr(hra)], ["Special allowance", inr(special)]], foot: [["Gross earnings", inr(g)]] });
  const y1 = doc.lastAutoTable.finalY;
  doc.autoTable({ ...common, margin: { left: 109, right: 14 }, head: [["Deductions", "Amount"]], body: [["Provident fund (12%)", inr(p.PF)], ["Professional tax", inr(p.PT)], ["Loss of pay (" + p["LOP days"] + " days)", inr(p.Deduction)]], foot: [["Total deductions", inr(totalDed)]] });
  const y2 = Math.max(y1, doc.lastAutoTable.finalY) + 10;
  // net pay
  doc.setFillColor(240, 233, 254); doc.setDrawColor(124, 58, 237); doc.roundedRect(14, y2, 182, 28, 3, 3, "FD");
  doc.setTextColor(110); doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.text("Net pay (Gross earnings - Total deductions)", 20, y2 + 9);
  doc.setTextColor(124, 58, 237); doc.setFont("helvetica", "bold"); doc.setFontSize(19); doc.text(inr(p.Net), 190, y2 + 10, { align: "right" });
  doc.setTextColor(30); doc.setFontSize(9.5); doc.text("Rupees " + inWords(p.Net) + " only", 20, y2 + 21);
  // signature
  doc.setDrawColor(160); doc.line(140, y2 + 52, 196, y2 + 52);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(110); doc.text("Authorised signatory, GMA Tech HR", 168, y2 + 57, { align: "center" });
  // footer
  doc.setDrawColor(124, 58, 237); doc.line(14, 280, 196, 280);
  doc.setFontSize(8); doc.text("This is a computer-generated payslip and does not need a signature. PAN, UAN, bank and GSTIN numbers shown are demo values.", 14, 285);
  doc.text("GMA Tech Solution  |  " + no, 14, 290); doc.text("Page 1 of 1", 196, 290, { align: "right" });
  return doc;
}
export const payslipPdf = (p, e) => save("Payslip-" + p.Employee.replace(/ /g, "-") + "-" + p.Month + ".pdf", buildPayslip(p, e).output("blob"));
