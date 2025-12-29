// src/ui.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";

export function cn(...a) {
  return a.filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  left,
  right,
  children,
  className,
  ...props
}) {
  return (
    <button
      className={cn("btn", `btn-${variant}`, `btn-${size}`, className)}
      {...props}
    >
      {left ? <span className="btnIcon">{left}</span> : null}
      <span className="btnText">{children}</span>
      {right ? <span className="btnIcon">{right}</span> : null}
    </button>
  );
}

export function Badge({ tone = "neutral", children }) {
  return <span className={cn("badge", `badge-${tone}`)}>{children}</span>;
}

export function Card({ title, subtitle, right, children, className }) {
  return (
    <div className={cn("card", className)}>
      {title || subtitle || right ? (
        <div className="cardHead">
          <div>
            {title ? <div className="cardTitle">{title}</div> : null}
            {subtitle ? <div className="cardSub">{subtitle}</div> : null}
          </div>
          <div className="cardRight">{right}</div>
        </div>
      ) : null}
      <div className="cardBody">{children}</div>
    </div>
  );
}

export function Stat({ label, value, delta }) {
  const tone = delta == null ? "neutral" : delta > 0 ? "good" : "bad";
  const sign = delta == null ? "" : delta > 0 ? "+" : "";
  return (
    <div className="stat">
      <div className="statLabel">{label}</div>
      <div className="statValue">{value}</div>
      {delta == null ? null : (
        <div className={cn("statDelta", `tone-${tone}`)}>
          {sign}
          {delta}%
        </div>
      )}
    </div>
  );
}

export function Divider({ className }) {
  return <div className={cn("divider", className)} />;
}

export function Input({ label, hint, ...props }) {
  return (
    <label className="field">
      {label ? <div className="fieldLabel">{label}</div> : null}
      <input className="input" {...props} />
      {hint ? <div className="fieldHint">{hint}</div> : null}
    </label>
  );
}

export function Select({ label, value, onChange, options = [] }) {
  return (
    <label className="field">
      {label ? <div className="fieldLabel">{label}</div> : null}
      <select
        className="input"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={cn("tab", active === t.id && "active")}
          onClick={() => onChange?.(t.id)}
          type="button"
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, title, children, onClose, footer }) {
  if (!open) return null;
  return (
    <div className="modalOverlay" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modalHead">
          <div className="modalTitle">{title}</div>
          <button className="iconBtn" onClick={onClose} type="button">
            ✕
          </button>
        </div>
        <div className="modalBody">{children}</div>
        {footer ? <div className="modalFoot">{footer}</div> : null}
      </div>
    </div>
  );
}

export function ToastHost() {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    window.__toast = (t) =>
      setToasts((p) => [...p, { id: crypto.randomUUID(), ...t }]);
  }, []);
  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => setToasts((p) => p.slice(1)), 3200);
    return () => clearTimeout(t);
  }, [toasts]);
  return (
    <div className="toastHost">
      {toasts.map((t) => (
        <div key={t.id} className={cn("toast", `toast-${t.tone || "neutral"}`)}>
          <div className="toastTitle">{t.title || "Update"}</div>
          {t.msg ? <div className="toastMsg">{t.msg}</div> : null}
        </div>
      ))}
    </div>
  );
}

export function Sparkline({ data = [] }) {
  const w = 120,
    h = 28;
  const max = Math.max(1, ...data);
  const min = Math.min(...data);
  const pts = data
    .map((v, i) => {
      const x = (i / Math.max(1, data.length - 1)) * w;
      const y = h - ((v - min) / Math.max(1, max - min)) * h;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <polyline
        points={pts}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export function LineChart({ series = [], height = 220 }) {
  // series: [{name, data:[{x,label,value}]}]
  const w = 600,
    h = height;
  const all = series.flatMap((s) => s.data.map((d) => d.value));
  const max = Math.max(1, ...all);
  const min = Math.min(...all);
  const xCount = Math.max(2, series[0]?.data?.length || 2);
  return (
    <div className="chartWrap">
      <svg
        className="chart"
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
      >
        {/* grid */}
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={i}
            x1="0"
            x2={w}
            y1={(i / 4) * h}
            y2={(i / 4) * h}
            stroke="rgba(0,0,0,0.08)"
          />
        ))}
        {series.map((s, si) => {
          const pts = s.data
            .map((d, i) => {
              const x = (i / (xCount - 1)) * w;
              const y = h - ((d.value - min) / Math.max(1, max - min)) * h;
              return `${x},${y}`;
            })
            .join(" ");
          return (
            <polyline
              key={s.name || si}
              points={pts}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              opacity={0.95 - si * 0.15}
            />
          );
        })}
      </svg>
      <div className="chartLegend">
        {series.map((s, i) => (
          <div key={i} className="legendItem">
            <span className="legendDot">●</span> {s.name}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Table({ columns, rows, compact = false }) {
  return (
    <div className={cn("tableWrap", compact && "compact")}>
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={r.id || idx}>
              {columns.map((c) => (
                <td key={c.key}>
                  {typeof c.render === "function" ? c.render(r) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function TextArea({ label, rows = 4, ...props }) {
  return (
    <label className="field">
      {label && <span className="label">{label}</span>}
      <textarea rows={rows} {...props} />
    </label>
  );
}

export function CommandPalette({ open, onClose, actions = [] }) {
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    if (open) setTimeout(() => ref.current?.focus?.(), 30);
  }, [open]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return actions;
    return actions.filter(
      (a) =>
        (a.title || "").toLowerCase().includes(s) ||
        (a.desc || "").toLowerCase().includes(s) ||
        (a.tags || []).some((t) => String(t).toLowerCase().includes(s))
    );
  }, [q, actions]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Command Palette"
      footer={
        <div className="muted">
          Tip: press <b>Ctrl</b> + <b>K</b> anytime
        </div>
      }
    >
      <Input
        label="Search commands"
        placeholder="e.g., create work order, open compliance pack, start simulation…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        ref={ref}
      />
      <Divider />
      <div className="cmdList">
        {filtered.map((a) => (
          <button
            key={a.id}
            className="cmdItem"
            type="button"
            onClick={() => {
              a.onRun?.();
              onClose?.();
            }}
          >
            <div className="cmdTitle">{a.title}</div>
            <div className="cmdDesc">{a.desc}</div>
            <div className="cmdTags">
              {(a.tags || []).slice(0, 4).map((t) => (
                <Badge key={t} tone="neutral">
                  {t}
                </Badge>
              ))}
            </div>
          </button>
        ))}
        {!filtered.length ? (
          <div className="muted">No matching commands.</div>
        ) : null}
      </div>
    </Modal>
  );
}
