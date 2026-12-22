import React, { useState } from "react";
import { Pick } from "../components/SearchSelect.jsx";
import { Table } from "../components/DataTable.jsx";
import { useFeedback } from "../components/Feedback.jsx";
import { spec, UNIQUE, OPTIONAL, refs } from "../data/mockData.js";

export function Crud({ page, db, setDb, blank = {}, extraCols = [], check, post, actions, rows, empOnly, hideCols = [] }) {
  const fields = spec[page];
  const cols = [...fields.map((x) => x[0]), ...extraCols].filter((c) => !hideCols.includes(c));
  const mk = (d) => (typeof blank === "function" ? blank(d) : blank);
  const [f, setF] = useState(mk(db));
  const [msg, setMsg] = useState("");
  const [del, setDel] = useState(0);
  const { toast } = useFeedback();
  const options = (t) =>
    Array.isArray(t) ? t : t === "Employees" ? (empOnly || db.Employees.filter((e) => e.Status === "Active").map((e) => e.Name)) : db[t].map((x) => x.Name);

  const save = () => {
    const r = {};
    for (const [k, t] of fields) {
      let v = f[k];
      if (v === undefined || String(v).trim() === "") {
        if (!OPTIONAL.includes(k)) return setMsg("Fill in " + k + ".");
        v = "";
      }
      r[k] = t === "n" ? Number(v) : String(v).trim();
      if (t === "n" && !(r[k] >= 0)) return setMsg("Enter a valid " + k + ".");
    }
    const id = f.id || Date.now();
    const old = f.id && db[page].find((x) => x.id === id);
    if (UNIQUE.includes(page) && db[page].some((x) => x.id !== id && x.Name.toLowerCase() === r.Name.toLowerCase()))
      return setMsg("That name already exists.");
    const err = check && check(r, db, old);
    if (err) return setMsg(err);
    const rec = { ...(old || {}), ...r, ...(post ? post(r, db, old) : {}), id };
    const next = { ...db, [page]: old ? db[page].map((x) => (x.id === id ? rec : x)) : [...db[page], rec] };
    if (old && old.Name && old.Name !== r.Name)
      for (const [s, k] of refs(page)) next[s] = next[s].map((x) => (x[k] === old.Name ? { ...x, [k]: r.Name } : x));
    setDb(next);
    setF(mk(next));
    setMsg("Saved.");
    toast("Saved");
  };
  const remove = (r) => {
    if (refs(page).some(([s, k]) => db[s].some((x) => x[k] === r.Name))) {
      setDel(0);
      return setMsg(r.Name + " is in use, so it can’t be deleted.");
    }
    if (del !== r.id) {
      setDel(r.id);
      return setMsg("Click Confirm to delete " + (r.Name || "this record") + ".");
    }
    const next = { ...db, [page]: db[page].filter((x) => x.id !== r.id) };
    setDb(next); setF(mk(next)); setDel(0); setMsg("Deleted.");
    toast("Deleted");
  };

  return (
    <div>
      <div className="box">
        <h3>{f.id ? "Edit" : "New"} {page}</h3>
        <div className="form">
          {fields.map(([k, t]) => (
            <label key={k}>
              {k}
              {t === "t" || t === "n" || t === "d" ? (
                <input type={t === "n" ? "number" : t === "d" ? "date" : "text"} min="0" value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
              ) : (
                <Pick value={f[k]} options={options(t)} onPick={(v) => setF({ ...f, [k]: v })} />
              )}
            </label>
          ))}
          <div>
            <button className="primary" onClick={save}>Save</button>{" "}
            <button onClick={() => { setF(mk(db)); setMsg(""); }}>Clear</button>
          </div>
        </div>
        <div role="status">{msg}</div>
      </div>
      <Table title={page} cols={cols} data={rows || db[page]} actions={(r) => (
        <>
          {actions && actions(r)}
          <button onClick={() => setF(r)}>Edit</button>{" "}
          <button onClick={() => remove(r)}>{del === r.id ? "Confirm" : "Delete"}</button>
        </>
      )} />
    </div>
  );
}
