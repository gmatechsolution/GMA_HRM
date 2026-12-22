import React, { useState } from "react";
import { LOGO } from "../assets/logo.js";

export const Logo = ({ size = 38 }) => (
  <img className="logo" src={LOGO} width={size} height={size} alt="GMA Tech logo" />
);

export const Name = () => (
  <span>
    <span className="gm">GMA</span> <span className="tk">Tech</span>
  </span>
);
