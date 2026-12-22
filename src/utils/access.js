export const descendants = (db, name) => {
  const out = [name];
  for (let i = 0; i < out.length; i++) db.Employees.forEach((e) => { if (e["Reports to"] === out[i] && !out.includes(e.Name)) out.push(e.Name); });
  return out;
};
export const scopeOf = (db, me) =>
  me.Role === "HR" ? db.Employees.map((e) => e.Name) : me.Role === "Employee" ? [me.Name] : descendants(db, me.Name);
export const ROLES = ["HR", "Manager", "Team Lead", "Employee"];
export const roleColor = { HR: "#ef5d6c", Manager: "#5b4be1", "Team Lead": "#f7a928", Employee: "#12b5a5" };
