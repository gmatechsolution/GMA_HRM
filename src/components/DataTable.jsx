import React, { useState } from "react";
import { screen } from "../utils/format.js";
import { listPdf, listExcel } from "../utils/exports.js";

export const Table = ({ cols, data, actions, title }) => {
  const [q, setQ] = useState(""),
    [err, setErr] = useState(""),
    [n, setN] = useState(25);
  const name = title || screen.cur;
  const list = data.filter((r) =>
    cols.some((c) =>
      String(r[c] ?? "")
        .toLowerCase()
        .includes(q.toLowerCase()),
    ),
  );
  return (
    <div className="box">
      <div className="tools">
        <input
          aria-label="Search table"
          placeholder="Search…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <span>
          {[
            ["PDF", listPdf],
            ["Excel", listExcel],
          ].map(([l, f]) => (
            <button
              key={l}
              onClick={async () => {
                try {
                  setErr("");
                  await f(name, cols, list);
                } catch (e) {
                  setErr("Not saved. Try again.");
                }
              }}
            >
              Export {l}
            </button>
          ))}
          <span role="status">{err}</span>
        </span>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c}>{c}</th>
              ))}
              {actions && <th></th>}
            </tr>
          </thead>
          <tbody>
            {list.slice(0, n).map((r) => (
              <tr key={r.id}>
                {cols.map((c) => (
                  <td key={c}>{r[c]}</td>
                ))}
                {actions && <td>{actions(r)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p>No records found.</p>}
        {list.length > n && <button onClick={() => setN(n + 25)}>Show more ({list.length - n} left)</button>}
      </div>
    </div>
  );
};
