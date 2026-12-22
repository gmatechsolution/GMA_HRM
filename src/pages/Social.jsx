import React, { useState } from "react";
import { Pick } from "../components/SearchSelect.jsx";
import { today } from "../utils/format.js";
import { useFeedback } from "../components/Feedback.jsx";

export function Announcements({ db, setDb, me }) {
  const [a, setA] = useState({ Title: "", Message: "" });
  const [k, setK] = useState({ To: "", Message: "" });
  const [msg, setMsg] = useState("");
  const fb = useFeedback();
  const add = (p) => setDb({ ...db, Posts: [{ id: Date.now(), Date: today, From: me.Name, ...p }, ...db.Posts] });
  const post = () => { if (!a.Title.trim() || !a.Message.trim()) return setMsg("Enter a title and a message."); add({ Type: "Announcement", ...a }); setA({ Title: "", Message: "" }); setMsg("");
    fb.pop("done", "Announcement posted", "Everyone can see it now."); };
  const kudos = () => { if (!k.To || !k.Message.trim()) return setMsg("Choose a colleague and write a message."); add({ Type: "Kudos", ...k }); setK({ To: "", Message: "" }); setMsg("");
    fb.pop("done", "Kudos sent", "Your appreciation was sent to " + k.To + "."); };
  const list = (t) => db.Posts.filter((p) => p.Type === t);
  return (
    <div><p role="status">{msg}</p>
      <div className="grid">
        <div>
          {me.Role !== "Employee" && (
            <div className="box"><h3>Post an announcement</h3><div className="form">
              <label>Title<input value={a.Title} onChange={(e) => setA({ ...a, Title: e.target.value })} /></label>
              <label>Message<input value={a.Message} onChange={(e) => setA({ ...a, Message: e.target.value })} /></label>
              <div><button className="primary" onClick={post}>Post</button></div></div></div>
          )}
          {list("Announcement").map((p) => <div className="box" key={p.id}><b>📢 {p.Title}</b><p>{p.Message}</p><small>{p.From} · {p.Date}</small></div>)}
        </div>
        <div>
          <div className="box"><h3>Give kudos</h3><div className="form">
            <label>Colleague<Pick value={k.To} options={db.Employees.filter((e) => e.Name !== me.Name && e.Status === "Active").map((e) => e.Name)} onPick={(v) => setK({ ...k, To: v })} /></label>
            <label>Message<input value={k.Message} onChange={(e) => setK({ ...k, Message: e.target.value })} /></label>
            <div><button className="primary" onClick={kudos}>Send</button></div></div></div>
          {list("Kudos").map((p) => <div className="box" key={p.id}><b>🌟 {p.From} → {p.To}</b><p>{p.Message}</p><small>{p.Date}</small></div>)}
        </div>
      </div>
    </div>
  );
}

const Node = ({ db, name, me, depth = 0 }) => {
  const e = db.Employees.find((x) => x.Name === name), kids = db.Employees.filter((x) => x["Reports to"] === name);
  return (
    <li>
      {kids.length > 0 ? (
        <details open={depth < 2}>
          <summary><span className={"node" + (name === me.Name ? " me" : "")}><b>{name}</b><small>{e.Designation} · {kids.length} report{kids.length > 1 ? "s" : ""}</small></span></summary>
          <ul>{kids.map((c) => <Node key={c.id} db={db} name={c.Name} me={me} depth={depth + 1} />)}</ul>
        </details>
      ) : <div className={"node" + (name === me.Name ? " me" : "")}><b>{name}</b><small>{e.Designation}</small></div>}
    </li>
  );
};
export function OrgChart({ db, me }) {
  return <div className="box scroll"><ul className="tree">{db.Employees.filter((e) => !e["Reports to"]).map((e) => <Node key={e.id} db={db} name={e.Name} me={me} />)}</ul></div>;
}
