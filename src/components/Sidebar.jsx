// src/components/Sidebar.jsx
import React, { useMemo, useState } from "react";
import { cn, Badge } from "../ui";

function Group({ title, icon, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="navGroup">
      <button
        className="navGroupHead"
        type="button"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="navGroupTitle">
          <span className="navIcon">{icon}</span>
          <span>{title}</span>
        </div>
        <span className="chev">{open ? "▾" : "▸"}</span>
      </button>
      {open ? <div className="navItems">{children}</div> : null}
    </div>
  );
}

function Item({ icon, label, badge, active, onClick }) {
  return (
    <button
      className={cn("navItem", active && "active")}
      type="button"
      onClick={onClick}
    >
      <div className="navLeft">
        <span className="navIcon">{icon}</span>
        <span>{label}</span>
      </div>
      {badge ? <span className="navBadge">{badge}</span> : null}
    </button>
  );
}

export default function Sidebar({ ctx }) {
  const { route, setRoute, tenant, liveStatus } = ctx;

  const groups = useMemo(
    () => [
      {
        title: "City Command Center",
        icon: "🏛️",
        open: true,
        items: [
          { id: "overview", label: "Overview", icon: "📊", badge: "KPIs" },
          {
            id: "monitoring",
            label: "Monitoring & Incidents",
            icon: "🛰️",
            badge: `${liveStatus.incidentsOpen} open`,
          },
          {
            id: "agents",
            label: "Workflow Orchestrator",
            icon: "🧠",
            badge: "Sagas",
          },
        ],
      },
      {
        title: "Citizen + Services",
        icon: "🧑‍🤝‍🧑",
        open: true,
        items: [
          {
            id: "markets",
            label: "Service Marketplace",
            icon: "🧾",
            badge: "311",
          },
          {
            id: "screener",
            label: "Permits & Licensing",
            icon: "🪪",
            badge: "Approvals",
          },
          {
            id: "newsSentiment",
            label: "CommunitySphere Gov",
            icon: "🗳️",
            badge: "Engagement",
          },
        ],
      },
      {
        title: "Infrastructure + Utilities",
        icon: "🏗️",
        open: false,
        items: [
          {
            id: "portfolio",
            label: "InfraNet Work Orders",
            icon: "🛠️",
            badge: "Assets",
          },
          {
            id: "orders",
            label: "Wallet / Wallet Pro",
            icon: "💳",
            badge: "Payments",
          },
          {
            id: "risk",
            label: "Compliance & Audit",
            icon: "🔐",
            badge: "FOIA",
          },
        ],
      },
      {
        title: "Planning + Policy + Twin",
        icon: "🧭",
        open: false,
        items: [
          { id: "strategyLab", label: "CitiPlan AI", icon: "🗺️", badge: "Sim" },

          // ✅ NEW: City Atlas Map (Geo + neighborhood overlays)
          {
            id: "city-map",
            label: "City Atlas Map",
            icon: "🧩",
            badge: "Geo",
          },

          {
            id: "backtest",
            label: "OmniWorld AI Twin",
            icon: "🌐",
            badge: "What-If",
          },
          {
            id: "aigathering",
            label: "PolicyMind",
            icon: "📚",
            badge: "Evidence",
          },
        ],
      },
      {
        title: "Data + Intelligence",
        icon: "🧬",
        open: false,
        items: [
          {
            id: "pipelines",
            label: "Data Platform & Pipelines",
            icon: "🧪",
            badge: "CDC",
          },
          {
            id: "modelLab",
            label: "Knowledge Graph / MDM",
            icon: "🧷",
            badge: "Entities",
          },
          {
            id: "education",
            label: "Education Center",
            icon: "🎓",
            badge: "Training",
          },
        ],
      },
    ],
    [liveStatus]
  );

  return (
    <aside className="sidebar">
      <div className="sbCard">
        <div className="sbTop">
          <div className="brandRow">
            <div className="brandMark" />
            <div>
              <div className="brandName">Smart City AI</div>
              <div className="brandMeta">
                {tenant.name} • {tenant.environment} • {tenant.dataResidency}
              </div>
            </div>
          </div>

          <div className="sbSearch">
            <input
              className="inputSmall"
              placeholder="Jump to… (try: permits, work orders, atlas)"
              onKeyDown={(e) => {
                if (e.key === "Enter")
                  window.__toast?.({
                    tone: "good",
                    title: "Search",
                    msg: `Searching: ${e.currentTarget.value}`,
                  });
              }}
            />
            <button
              className="iconBtn"
              type="button"
              onClick={() => window.__openCmd?.()}
            >
              ⌘
            </button>
          </div>
        </div>

        <div className="sbNav">
          {groups.map((g) => (
            <Group
              key={g.title}
              title={g.title}
              icon={g.icon}
              defaultOpen={g.open}
            >
              {g.items.map((it) => (
                <Item
                  key={it.id}
                  icon={it.icon}
                  label={it.label}
                  badge={it.badge}
                  active={route === it.id}
                  onClick={() => setRoute(it.id)}
                />
              ))}
            </Group>
          ))}
        </div>

        <div className="sbFoot">
          <div className="livePill">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                className={cn("dot", liveStatus.servicesDegraded ? "warn" : "")}
              />
              <div>
                <div style={{ fontWeight: 900 }}>Live System Status</div>
                <div className="muted">
                  Healthy {liveStatus.servicesHealthy} • Degraded{" "}
                  {liveStatus.servicesDegraded} • Bus {liveStatus.eventBusLagMs}
                  ms
                </div>
              </div>
            </div>
            <Badge tone={liveStatus.auditLedgerWriteOk ? "good" : "bad"}>
              {liveStatus.auditLedgerWriteOk ? "Ledger OK" : "Ledger Error"}
            </Badge>
          </div>
          <div className="muted">
            Tip: Press <b>Ctrl</b>+<b>K</b> for commands.
          </div>
        </div>
      </div>
    </aside>
  );
}
