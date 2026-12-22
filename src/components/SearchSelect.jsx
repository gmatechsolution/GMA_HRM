import React, { useState } from "react";

export function Pick({ value, options, onPick, hint }) {
  const [q, setQ] = useState(null),
    [i, setI] = useState(0);
  const list = options.filter((o) => o.toLowerCase().includes((q || "").toLowerCase()));
  const choose = (o, el) => {
    onPick(o);
    el.blur();
  };
  return (
    <div className="dd">
      <input
        role="combobox"
        aria-label={hint || "Select"}
        aria-expanded={q !== null}
        placeholder={hint || "Type to search"}
        value={q === null ? value || "" : q}
        onFocus={() => {
          setQ("");
          setI(0);
        }}
        onChange={(e) => {
          setQ(e.target.value);
          setI(0);
        }}
        onBlur={() => setQ(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setI(Math.max(0, Math.min(list.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
          }
          if (e.key === "Enter" && list[i]) choose(list[i], e.target);
          if (e.key === "Escape") e.target.blur();
        }}
      />
      {q !== null && (
        <div className="menu">
          {list.map((o, n) => (
            <button
              type="button"
              className={n === i ? "hi" : ""}
              key={o}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(o, document.activeElement);
              }}
            >
              {o}
            </button>
          ))}
          {!list.length && <div style={{ padding: 8 }}>No match</div>}
        </div>
      )}
    </div>
  );
}
