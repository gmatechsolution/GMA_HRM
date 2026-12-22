export const today = new Date().toLocaleDateString("en-CA");
export const rs = (n) => "₹" + Number(n).toLocaleString("en-IN");
export const COL = ["#12b5a5", "#5b4be1", "#f7a928", "#ef5d6c", "#3aa0ff"];
export const screen = { cur: "Dashboard" };
export const addDays = (d, n) => {
  const x = new Date(d + "T00:00:00");
  x.setDate(x.getDate() + n);
  return x.toLocaleDateString("en-CA");
};
export const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5) + 1;
export const holidayIcon = (n) =>
  /christmas/i.test(n) ? "🎄" : /new year/i.test(n) ? "🎆" : /pongal/i.test(n) ? "🌾" : /republic|independence/i.test(n) ? "🇮🇳" : /diwali|deepavali/i.test(n) ? "🪔" : /gandhi/i.test(n) ? "🕊️" : /tamil/i.test(n) ? "🌼" : "🎉";
