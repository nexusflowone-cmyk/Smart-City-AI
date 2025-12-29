// src/components/TopBar.jsx
import React from "react";
import { Button } from "../ui";

export default function TopBar({
  title,
  subtitle,
  onPrimary,
  primaryLabel = "New Action",
  right,
}) {
  return (
    <div className="topBar">
      <div className="topBarInner">
        <div>
          <div className="pageTitle">{title}</div>
          {subtitle ? <div className="subTitle">{subtitle}</div> : null}
        </div>
        <div className="topActions">
          <span className="kbd">Ctrl K</span>
          {right}
          <Button onClick={onPrimary} left="＋">
            {primaryLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
