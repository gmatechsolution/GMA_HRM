import { today, addDays } from "../utils/format.js";
import { months, calcPay } from "../utils/payroll.js";

const STAGES = ["Applied", "Screening", "Interview", "Offered", "Hired", "Rejected"];
export const STATUS = ["Present", "Absent", "Half day", "On leave"];
export const spec = {
  Employees: [["Code", "t"], ["Name", "t"], ["Department", "Departments"], ["Designation", "Designations"], ["Role", ["HR", "Manager", "Team Lead", "Employee"]], ["Reports to", "Employees"], ["Email", "t"], ["Phone", "t"], ["DOB", "d"], ["Joining", "d"], ["Salary", "n"], ["Status", ["Active", "Inactive"]], ["Password", "t"]],
  Departments: [["Name", "t"]],
  Designations: [["Name", "t"]],
  "Leave types": [["Name", "t"], ["Days per year", "n"]],
  Holidays: [["Date", "d"], ["Name", "t"]],
  "Leave requests": [["Employee", "Employees"], ["Leave type", "Leave types"], ["From", "d"], ["To", "d"], ["Reason", "t"]],
  Candidates: [["Name", "t"], ["Position", "Designations"], ["Phone", "t"], ["Stage", STAGES], ["Applied", "d"]],
  Goals: [["Employee", "Employees"], ["Goal", "t"], ["Due", "d"], ["Progress", "n"]],
};
export const STAGE_LIST = STAGES;
export const UNIQUE = ["Employees", "Departments", "Designations", "Leave types"];
export const OPTIONAL = ["Email", "Phone", "Reason", "Reports to"];
const EXTRA = { Employees: [["Attendance", "Employee"], ["Payroll", "Employee"]] };
export const ALL = ["Dashboard", "Employees", "My team", "Org chart", "Departments", "Designations", "Attendance", "My attendance", "Leave requests", "My leave", "Holidays", "Leave types", "Payroll", "My payslips", "Recruitment", "Goals", "Announcements", "Reports", "Access control"];
const common = ["Dashboard", "Org chart", "My attendance", "My leave", "My payslips", "Goals", "Announcements", "Holidays"];
export const defaultAccess = {
  Manager: [...common, "My team", "Attendance", "Leave requests", "Reports"],
  "Team Lead": [...common, "My team", "Attendance", "Leave requests"],
  Employee: common,
};
export const refs = (page) => [
  ...Object.entries(spec).flatMap(([s, fl]) => fl.filter(([, t]) => t === page).map(([k]) => [s, k])),
  ...(EXTRA[page] || []),
];
export const groups = {
  Home: ["Dashboard", "Announcements"],
  "My space": ["My attendance", "My leave", "My payslips", "Goals"],
  Team: ["My team", "Attendance", "Leave requests"],
  People: ["Employees", "Org chart", "Departments", "Designations"],
  Company: ["Holidays", "Leave types", "Payroll", "Recruitment", "Reports", "Access control"],
};

const rows = (keys, a) => a.map((r, i) => ({ id: i + 1, ...Object.fromEntries(keys.split(",").map((k, j) => [k, r[j]])) }));
const F = ["Aarav", "Abinaya", "Aditya", "Akash", "Amudha", "Anand", "Anjali", "Aravind", "Balaji", "Bharath", "Chitra", "Dinesh", "Elango", "Gayathri", "Gowtham", "Hari", "Indhu", "Jagan", "Kavin", "Keerthi", "Kiran", "Madhan", "Manoj", "Meera", "Naveen", "Nandini", "Pavithra", "Pooja", "Prabhu", "Rahul", "Revathi", "Sakthi", "Sangeetha", "Sathya", "Selvi", "Sowmya", "Surya", "Tamil", "Uma", "Varun", "Vasanth", "Yamini"];
const L = ["Sharma", "Iyer", "Pillai", "Nair", "Reddy", "Raj", "Bose", "Menon", "Gupta", "Das", "Krishnan", "Murugan", "Subramani", "Natarajan", "Chandran", "Velu", "Ganesh", "Prasad", "Mohan", "Anand"];
const used = new Set(["Meena Devi", "Mohan S", "Lakshmi N", "Arun Kumar", "Rajesh Babu", "Deepa Raman", "Divya M", "Vimal Raj", "Harish Babu", "Anitha K", "Karthik R"]);
const gen = (i) => { let k = i; for (;;) { const nm = F[(k * 7) % F.length] + " " + L[(k * 3 + Math.floor(k / F.length)) % L.length]; if (!used.has(nm)) { used.add(nm); return nm; } k += 1; } };
const TL = [
  ["Arun Kumar", "Engineering", "Frontend Team Lead", "Mohan S", ["UI Developer", "Frontend Developer"], 13],
  ["Rajesh Babu", "Engineering", "Backend Team Lead", "Mohan S", ["Backend Developer", "Database Developer"], 13],
  ["Deepa Raman", "Engineering", "QA Team Lead", "Mohan S", ["QA Engineer", "Test Analyst"], 13],
  ["Divya M", "Support", "Support Team Lead", "Mohan S", ["Support Engineer", "Support Executive"], 13],
  ["Vimal Raj", "Sales", "Sales North Team Lead", "Lakshmi N", ["Sales Executive", "Business Executive"], 13],
  ["Harish Babu", "Sales", "Sales South Team Lead", "Lakshmi N", ["Sales Executive", "Business Executive"], 13],
  ["Anitha K", "Finance", "Accounts Team Lead", "Lakshmi N", ["Accountant", "Accounts Executive"], 12],
];
// name, department, designation, salary, role, reports to, email
const E = [
  ["Meena Devi", "Human Resources", "HR Manager", 80000, "HR", "", "meena"],
  ["Mohan S", "Engineering", "Engineering Manager", 120000, "Manager", "Meena Devi", "mohan"],
  ["Lakshmi N", "Sales", "Business Manager", 110000, "Manager", "Meena Devi", "lakshmi"],
];
TL.forEach((t, i) => E.push([t[0], t[1], t[2], 65000 + i * 1500, "Team Lead", t[3], t[0].split(" ")[0].toLowerCase()]));
let gi = 0;
TL.forEach((t) => {
  for (let j = 0; j < t[5]; j++) {
    const nm = t[0] === "Arun Kumar" && j === 0 ? "Karthik R" : gen(gi);
    gi += 1;
    E.push([nm, t[1], t[4][j % 2], 22000 + ((gi * 1700) % 26000), "Employee", t[0], nm === "Karthik R" ? "karthik" : nm.toLowerCase().replace(" ", ".")]);
  }
});
const mm = new Date().getMonth() + 1;
const att = [];
let n = 1;
for (let k = 14; k >= 0; k--) {
  const d = addDays(today, -k);
  if (new Date(d + "T00:00:00").getDay() === 0) continue;
  E.forEach((e, i) => {
    const r = (i * 7 + k * 3) % 13;
    const st = r === 0 ? "Absent" : r === 1 ? "Half day" : "Present";
    att.push({ id: n++, Date: d, Employee: e[0], Status: st, In: st === "Absent" ? "" : "09:" + String(i % 40 + 5).padStart(2, "0"), Out: st === "Absent" || k === 0 ? "" : "18:" + String(i % 40 + 5).padStart(2, "0") });
  });
}
const users = E.map((e, i) => ({
  id: i + 1, Code: "GMA" + String(i + 1).padStart(3, "0"), Name: e[0], Department: e[1], Designation: e[2], Role: e[4], "Reports to": e[5],
  Email: e[6] + "@gma.tech.co.in", Phone: "90000 " + String(10000 + i * 7).slice(-5),
  DOB: (1984 + (i % 15)) + "-" + String(i % 9 === 0 ? mm : ((i * 5) % 12) + 1).padStart(2, "0") + "-" + String(((i * 7) % 27) + 1).padStart(2, "0"),
  Joining: i % 8 === 2 ? addDays(today, -365 * (1 + (i % 3)) + 2) : addDays(today, -1200 + i * 11), Salary: e[3], Status: "Active", Password: i === 0 ? "GmaTech@" : "Gma@123",
}));
const types = ["Casual Leave", "Sick Leave", "Earned Leave"];
const lv = [["Karthik R", "Sick Leave", -20, -19, "Fever", "Approved"], ["Karthik R", "Casual Leave", 2, 3, "Family function", "Pending"], ["Arun Kumar", "Casual Leave", 4, 4, "Personal work", "Pending"]];
for (let k = 0; k < 14; k++) { const e = E[5 + k * 7]; const past = k % 3 !== 0; lv.push([e[0], types[k % 3], past ? -12 + k : 3 + k, past ? -11 + k : 4 + k, "Personal", past ? (k % 3 === 1 ? "Approved" : "Rejected") : "Pending"]); }
export const start = {
  Departments: rows("Name", [["Engineering"], ["Support"], ["Sales"], ["Finance"], ["Human Resources"]]),
  Designations: rows("Name", [...new Set(E.map((e) => e[2]))].map((x) => [x])),
  "Leave types": rows("Name,Days per year", [["Casual Leave", 12], ["Sick Leave", 12], ["Earned Leave", 15]]),
  Holidays: rows("Date,Name", [["2026-01-26", "Republic Day"], ["2026-04-14", "Tamil New Year"], ["2026-08-15", "Independence Day"], ["2026-10-02", "Gandhi Jayanti"], ["2026-11-08", "Diwali"], ["2026-12-25", "Christmas"], ["2027-01-01", "New Year"], ["2027-01-14", "Pongal"], ["2027-01-26", "Republic Day"]]),
  Employees: users,
  Attendance: att,
  "Leave requests": rows("Employee,Leave type,From,To,Reason,Days,Status", [
    ["Karthik R", "Casual Leave", addDays(today, 2), addDays(today, 3), "Family function", 2, "Pending"],
    ["Ravi P", "Sick Leave", addDays(today, -5), addDays(today, -4), "Fever", 2, "Approved"],
    ["Priya S", "Earned Leave", addDays(today, 10), addDays(today, 14), "Travel", 5, "Pending"],
    ["Vignesh T", "Casual Leave", today, today, "Personal work", 1, "Approved"]]),
  Candidates: rows("Name,Position,Phone,Stage,Applied", [
    ["Harini V", "Developer", "90000 20001", "Interview", addDays(today, -6)], ["Gokul M", "Support Engineer", "90000 20002", "Screening", addDays(today, -4)],
    ["Sneha A", "Accountant", "90000 20003", "Offered", addDays(today, -12)], ["Bala K", "Sales Executive", "90000 20004", "Applied", addDays(today, -1)]]),
  Goals: users.map((u, i) => ({ id: i + 1, Employee: u.Name, Goal: ["Complete assigned module", "Reduce pending tasks", "Improve customer rating", "Finish training course"][i % 4], Due: addDays(today, 10 + (i % 5) * 7), Progress: (i * 13) % 100 })),
  Posts: [
    { id: 1, Type: "Announcement", From: "Meena Devi", Title: "Year-end party", Message: "Join us on the last Friday of the month at 5 PM in the main hall.", Date: today },
    { id: 2, Type: "Announcement", From: "Meena Devi", Title: "New HR portal", Message: "Mark attendance, apply leave and download payslips here.", Date: addDays(today, -2) },
    { id: 3, Type: "Kudos", From: "Arun Kumar", To: "Karthik R", Message: "Great job on the release night support!", Date: addDays(today, -1) }],
  Payroll: [],
  Access: defaultAccess,
};
start.Payroll = months().slice(1, 3).flatMap((m, j) => users.map((e, i) => ({ id: j * 100 + i + 1, ...calcPay(att, e, m) })));
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem("gma-hrm-v3"));
    if (d && d.Posts) return d;
  } catch (e) {}
  return start;
}
