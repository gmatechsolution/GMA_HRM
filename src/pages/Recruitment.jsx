import React from "react";
import { Crud } from "./Crud.jsx";
import { STAGE_LIST } from "../data/mockData.js";
import { today } from "../utils/format.js";

export function Recruitment({ db, setDb }) {
  const max = Math.max(1, ...STAGE_LIST.map((s) => db.Candidates.filter((c) => c.Stage === s).length));
  return (
    <div>
      <div className="box">
        <h3>Hiring pipeline</h3>
        {STAGE_LIST.map((s) => {
          const n = db.Candidates.filter((c) => c.Stage === s).length;
          return (
            <div className="bars" key={s}><span>{s}</span><i style={{ width: (n / max) * 55 + "%" }} /> {n}</div>
          );
        })}
      </div>
      <Crud page="Candidates" db={db} setDb={setDb} blank={{ Applied: today, Stage: "Applied" }} />
    </div>
  );
}
