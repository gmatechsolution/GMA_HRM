import React, { useState } from "react";
import { WORD } from "../assets/logo.js";
import { Name } from "../components/Brand.jsx";

const Eye = ({ off }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{off && <path d="M3 3l18 18" />}
  </svg>
);

export function Login({ onIn, users }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const me = users.find((x) => x.Email.toLowerCase() === u.trim().toLowerCase() && x.Password === p && x.Status === "Active");
    me ? onIn(me.Name) : setErr("Wrong email or password.");
  };
  return (
    <div className="login">
      <div className="shell">
        <div className="hero-side"><img src={WORD} alt="GMA Tech logo" /><div className="big"><Name /></div><p>HR Management</p></div>
        <form onSubmit={submit}>
          <h1>Welcome back</h1><p className="sub">Sign in to your HR workspace.</p>
          <label>Email<input autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} /></label>
          <label>Password
            <div className="pw"><input type={show ? "text" : "password"} autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}><Eye off={show} /></button></div></label>
          <button className="primary">Sign In</button>
          <p role="alert" className="bad">{err}</p>
        </form>
      </div>
    </div>
  );
}
