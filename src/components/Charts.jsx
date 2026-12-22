import React, { useState } from "react";
import { COL } from "../utils/format.js";

export const Bars = ({ title, data }) => {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return (
    <div className="box">
      <h3>{title}</h3>
      {data.map(([n, v]) => (
        <div className="bars" key={n}>
          <span>{n}</span>
          <i style={{ width: (v / max) * 55 + "%" }}></i>
          {v}
        </div>
      ))}
    </div>
  );
};

export function Pie({ title, data }) {
  const [a, setA] = useState(0);
  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      setA(1);
      return;
    }
    let id, s;
    const step = (n) => {
      s = s || n;
      const k = Math.min(1, (n - s) / 900);
      setA(1 - Math.pow(1 - k, 3));
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, []);
  const sum = data.reduce((n, d) => n + d[1], 0) || 1;
  let at = -Math.PI / 2;
  const sl = data.map((d, i) => {
    const from = at,
      len = Math.min((d[1] / sum) * a * 2 * Math.PI, 6.2831);
    at += len;
    if (len <= 0) return null;
    const pt = (g) => 150 + 130 * Math.cos(g) + " " + (80 + 65 * Math.sin(g));
    return [`M150 80L${pt(from)}A130 65 0 ${len > Math.PI ? 1 : 0} 1 ${pt(from + len)}Z`, COL[i % 5], d[0]];
  });
  return (
    <div className="box">
      <h3>{title}</h3>
      <svg
        viewBox="0 0 300 180"
        role="img"
        aria-label={title}
        style={{ width: "100%", maxWidth: 360, display: "block", margin: "auto" }}
      >
        {Array.from({ length: 22 }, (_, k) => (
          <g key={k} transform={"translate(0 " + (22 - k) + ")"} style={{ filter: "brightness(.65)" }}>
            {sl.map((x) => x && <path key={x[2]} d={x[0]} fill={x[1]} />)}
          </g>
        ))}
        {sl.map((x) => x && <path key={x[2]} d={x[0]} fill={x[1]} stroke="#fff" strokeWidth="1" />)}
      </svg>
      <div>
        {data.map((d, i) => (
          <div key={d[0]}>
            <span style={{ color: COL[i % 5] }}>● </span>
            {d[0]}: <b>{d[1]}</b> ({Math.round((d[1] / sum) * 100)}%)
          </div>
        ))}
      </div>
    </div>
  );
}

export const Line = ({ title, data }) => {
  const max = Math.max(1, ...data.map((d) => d[1])),
    x = (i) => 30 + i * (440 / Math.max(1, data.length - 1)),
    y = (v) => 150 - (v / max) * 125;
  return (
    <div className="box">
      <h3>{title}</h3>
      <svg className="line" viewBox="0 0 500 175">
        <polyline
          fill="none"
          stroke="#7657f5"
          strokeWidth="3"
          points={data.map((d, i) => x(i) + "," + y(d[1])).join(" ")}
        />
        {data.map((d, i) => (
          <g key={d[0]}>
            <circle cx={x(i)} cy={y(d[1])} r="4" fill="#5236d9">
              <title>{d[0] + ": " + d[1]}</title>
            </circle>
            <text x={x(i)} y={y(d[1]) - 8} textAnchor="middle">
              {d[1]}
            </text>
            <text x={x(i)} y="170" textAnchor="middle">
              {d[0].slice(-5)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
