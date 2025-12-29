// src/App.jsx
import React, { useEffect, useMemo, useState } from "react";
import "./styles.css";

import Sidebar from "./components/Sidebar";
import { CommandPalette, ToastHost } from "./ui";

import * as md from "./mockData";

// Pages (names kept per your tree, but repurposed for Smart City AI)
import Overview from "./pages/Overview";
import Markets from "./pages/Markets";
import Screener from "./pages/Screener";
import Portfolio from "./pages/Portfolio";
import Orders from "./pages/Orders";
import StrategyLab from "./pages/StrategyLab";
import Backtest from "./pages/Backtest";
import Risk from "./pages/Risk";
import NewsSentiment from "./pages/NewsSentiment";
import AIGathering from "./pages/AIGathering";
import Pipelines from "./pages/Pipelines";
import ModelLab from "./pages/ModelLab";
import Agents from "./pages/Agents";
import Monitoring from "./pages/Monitoring";
import EducationCenter from "./pages/EducationCenter";

// ✅ NEW PAGE IMPORT (correct location)
import CityMap from "./pages/CityMap";

export default function App() {
  const [route, setRoute] = useState("overview");
  const [cmdOpen, setCmdOpen] = useState(false);

  const data = useMemo(
    () => ({
      tenant: md.tenant,
      user: md.user,
      kpis: md.kpis,
      liveStatus: md.liveStatus,
      alerts: md.alerts,
      queues: md.queues,
      finance: md.finance,
      planning: md.planning,
      policy: md.policy,
      community: md.community,
      dataOps: md.dataOps,
      ops: md.ops,

      // ✅ include cityMap if you added it to mockData
      cityMap: md.cityMap,
    }),
    []
  );

  const actions = useMemo(
    () => [
      {
        id: "a1",
        title: "Create Work Order (InfraNet)",
        desc: "Dispatch crew and attach evidence + SLA",
        tags: ["InfraNet", "Ops"],
        onRun: () =>
          window.__toast?.({
            tone: "good",
            title: "Work Order Drafted",
            msg: "Draft WO created with crew options and asset mapping.",
          }),
      },
      {
        id: "a2",
        title: "Approve Permit Batch",
        desc: "Open approvals for permits in review",
        tags: ["Permits", "Approvals"],
        onRun: () =>
          window.__toast?.({
            tone: "good",
            title: "Approval Batch",
            msg: "Opened approval batch workflow with signatures.",
          }),
      },
      {
        id: "a3",
        title: "Run CitiPlan Simulation",
        desc: "Open scenario simulator with KPIs",
        tags: ["Planning", "Simulation"],
        onRun: () => setRoute("strategyLab"),
      },
      {
        id: "a4",
        title: "Open FOIA Evidence Pack",
        desc: "Export, redact, and attest FOIA request",
        tags: ["Compliance", "FOIA"],
        onRun: () => setRoute("risk"),
      },
      {
        id: "a5",
        title: "Create Citizen Notification",
        desc: "Send notices for outages or construction",
        tags: ["Engagement", "Outages"],
        onRun: () =>
          window.__toast?.({
            tone: "good",
            title: "Notification Draft",
            msg: "Drafted notice with affected zones + channels.",
          }),
      },
      {
        id: "a6",
        title: "Inspect Data Residency Policy",
        desc: "Review sovereignty controls & cross-border access",
        tags: ["Governance", "Residency"],
        onRun: () =>
          window.__toast?.({
            tone: "warn",
            title: "Residency Review",
            msg: "Opened residency policy review with approvals.",
          }),
      },
      {
        id: "a7",
        title: "Go to Monitoring",
        desc: "Incidents, SIEM, and operational telemetry",
        tags: ["Ops", "SIEM"],
        onRun: () => setRoute("monitoring"),
      },
      {
        id: "a8",
        title: "Open City Atlas Map",
        desc: "Interactive map with housing/crime/tax overlays",
        tags: ["Atlas", "Geo"],
        onRun: () => setRoute("city-map"),
      },
    ],
    []
  );

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    window.__openCmd = () => setCmdOpen(true);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ctx = {
    route,
    setRoute,
    tenant: data.tenant,
    liveStatus: data.liveStatus,
  };

  function render() {
    const p = { data, onOpenCmd: () => setCmdOpen(true) };

    // ✅ IMPORTANT: default must be LAST or CityMap never runs
    switch (route) {
      case "overview":
        return <Overview {...p} />;
      case "markets":
        return <Markets {...p} />;
      case "screener":
        return <Screener {...p} />;
      case "portfolio":
        return <Portfolio {...p} />;
      case "orders":
        return <Orders {...p} />;
      case "strategyLab":
        return <StrategyLab {...p} />;
      case "backtest":
        return <Backtest {...p} />;
      case "risk":
        return <Risk {...p} />;
      case "newsSentiment":
        return <NewsSentiment {...p} />;
      case "aigathering":
        return <AIGathering {...p} />;
      case "pipelines":
        return <Pipelines {...p} />;
      case "modelLab":
        return <ModelLab {...p} />;
      case "agents":
        return <Agents {...p} />;
      case "monitoring":
        return <Monitoring {...p} />;
      case "education":
        return <EducationCenter {...p} />;

      // ✅ NEW ROUTE (correct placement)
      case "city-map":
        return <CityMap data={data} />;

      // ✅ Default LAST
      default:
        return <Overview {...p} />;
    }
  }

  return (
    <div className="appShell">
      <Sidebar ctx={ctx} />
      <main className="main">{render()}</main>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        actions={actions}
      />
      <ToastHost />
    </div>
  );
}
