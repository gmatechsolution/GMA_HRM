import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

const Ctx = createContext({ pop() {}, toast() {} });
export const useFeedback = () => useContext(Ctx);
const CONF = ["#7c3aed", "#84cc16", "#f7a928", "#3aa0ff", "#ef5d6c"];

function Mark({ type }) {
  const bad = type === "reject";
  return (
    <svg className={"mk " + (bad ? "bad" : "good")} viewBox="0 0 100 100" width="96" height="96" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill="none" strokeWidth="6" />
      {bad ? <path d="M35 35 65 65M65 35 35 65" fill="none" strokeWidth="7" strokeLinecap="round" /> : <path d="M30 52 44 66 70 36" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

export function FeedbackProvider({ children }) {
  const [p, setP] = useState(null);
  const [t, setT] = useState(null);
  const pop = useCallback((type, title, text = "") => setP({ type, title, text }), []);
  const toast = useCallback((text) => setT({ text, k: Date.now() }), []);
  useEffect(() => {
    if (!p) return;
    const id = setTimeout(() => setP(null), 2400);
    const k = (e) => e.key === "Escape" && setP(null);
    addEventListener("keydown", k);
    return () => { clearTimeout(id); removeEventListener("keydown", k); };
  }, [p]);
  useEffect(() => { if (!t) return; const id = setTimeout(() => setT(null), 2200); return () => clearTimeout(id); }, [t]);
  return (
    <Ctx.Provider value={{ pop, toast }}>
      {children}
      {p && (
        <div className="pop-bg" onClick={() => setP(null)}>
          <div className={"pop-card " + p.type} role="alertdialog" aria-modal="true" aria-label={p.title} onClick={(e) => e.stopPropagation()}>
            <Mark type={p.type} />
            {p.type !== "reject" && (
              <div className="conf" aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => { const a = (i * 360) / 16; return <span key={i} style={{ "--x": Math.round(Math.cos((a * Math.PI) / 180) * 130) + "px", "--y": Math.round(Math.sin((a * Math.PI) / 180) * 110) + "px", "--c": CONF[i % 5] }} />; })}
              </div>
            )}
            <h3>{p.title}</h3><p>{p.text}</p>
            <button className="primary" autoFocus onClick={() => setP(null)}>OK</button>
          </div>
        </div>
      )}
      {t && <div className="toast" role="status" key={t.k}>✓ {t.text}</div>}
    </Ctx.Provider>
  );
}
