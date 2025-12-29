// src/pages/Monitoring.jsx
import React, { useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import Table from "../components/Table";
import LineChart from "../components/LineChart";
import {
  Badge,
  Button,
  Card,
  Divider,
  Input,
  Modal,
  Select,
  Sparkline,
  Stat,
  Tabs,
  TextArea,
} from "../ui";

function toneHealth(h) {
  const v = String(h || "").toLowerCase();
  if (v.includes("ok") || v.includes("healthy") || v.includes("green"))
    return "good";
  if (v.includes("degraded") || v.includes("warn") || v.includes("yellow"))
    return "warn";
  if (v.includes("down") || v.includes("critical") || v.includes("red"))
    return "bad";
  return "neutral";
}

function toneIncident(s) {
  const v = String(s || "").toLowerCase();
  if (v.includes("open")) return "warn";
  if (v.includes("escalated")) return "bad";
  if (v.includes("closed")) return "good";
  return "neutral";
}

export default function Monitoring({ data }) {
  const [tab, setTab] = useState("overview");
  const [openRunbook, setOpenRunbook] = useState(false);
  const [openIncident, setOpenIncident] = useState(false);
  const [openSlo, setOpenSlo] = useState(false);
  const [detail, setDetail] = useState(null);

  const ops = data.ops || {};
  const services = ops.services || [];
  const slos = ops.slos || [];
  const incidents = ops.incidents || [];
  const alerts = ops.alerts || [];
  const siem = ops.siemEvents || [];
  const audit = ops.audit || [];

  const series = useMemo(() => {
    const err = [2, 3, 2, 4, 5, 4, 3, 3, 2, 2].map((v, i) => ({
      x: i,
      value: v,
    }));
    const lat = [120, 130, 125, 140, 150, 145, 135, 132, 128, 126].map(
      (v, i) => ({ x: i, value: v })
    );
    const av = [
      99.92, 99.93, 99.94, 99.9, 99.89, 99.91, 99.93, 99.94, 99.95, 99.95,
    ].map((v, i) => ({ x: i, value: v }));
    return [
      { name: "Error Rate (x)", data: err },
      { name: "Latency (ms)", data: lat },
      { name: "Availability (%)", data: av },
    ];
  }, []);

  const stats = useMemo(() => {
    const down = services.filter((s) =>
      String(s.health).toLowerCase().includes("down")
    ).length;
    const openInc = incidents.filter((i) =>
      String(i.status).toLowerCase().includes("open")
    ).length;
    const activeAlerts = alerts.filter((a) =>
      String(a.state).toLowerCase().includes("firing")
    ).length;
    return [
      { label: "Services", value: String(services.length || 24), delta: +2.0 },
      { label: "Down", value: String(down || 0), delta: down ? +10 : -2 },
      {
        label: "Open Incidents",
        value: String(openInc || 3),
        delta: openInc ? +5 : -3,
      },
      { label: "Firing Alerts", value: String(activeAlerts || 6), delta: +8.0 },
    ];
  }, [services, incidents, alerts]);

  const serviceRows = useMemo(() => {
    return (services || []).map((s, idx) => ({
      ...s,
      name:
        s.name ||
        (idx % 6 === 0
          ? "wallet-core"
          : idx % 6 === 1
          ? "permits-core"
          : idx % 6 === 2
          ? "infranet-core"
          : idx % 6 === 3
          ? "mobility-core"
          : idx % 6 === 4
          ? "policy-engine"
          : "search-bff"),
      domain: s.domain || (idx % 2 ? "Citizen Services" : "Platform"),
      health: s.health || (idx % 9 === 0 ? "degraded" : "healthy"),
      version: s.version || `2026.01.${10 + idx}`,
      region: s.region || (idx % 2 ? "MX-Sovereign" : "MX-North"),
      slo: s.slo || (idx % 2 ? "99.9% / 250ms" : "99.95% / 180ms"),
      lastDeploy: s.lastDeploy || (idx % 2 ? "Today 09:10" : "Yesterday 21:05"),
    }));
  }, [services]);

  const serviceCols = [
    { key: "name", label: "Service" },
    { key: "domain", label: "Domain" },
    { key: "region", label: "Region" },
    { key: "version", label: "Version" },
    { key: "slo", label: "SLO" },
    {
      key: "health",
      label: "Health",
      render: (r) => <Badge tone={toneHealth(r.health)}>{r.health}</Badge>,
    },
    { key: "lastDeploy", label: "Last Deploy" },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setDetail({ type: "service", ...r })}
          >
            Open
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenRunbook(true)}
          >
            Runbook
          </Button>
        </div>
      ),
    },
  ];

  const sloRows = useMemo(() => {
    return (slos || []).map((s, idx) => ({
      ...s,
      id: s.id || `SLO-${500 + idx}`,
      service: s.service || (idx % 2 ? "permits-core" : "wallet-core"),
      target: s.target || (idx % 2 ? "99.9%" : "99.95%"),
      latency: s.latency || (idx % 2 ? "250ms" : "180ms"),
      budget: s.budget || (idx % 2 ? "62% remaining" : "48% remaining"),
      status: s.status || (idx % 4 === 0 ? "at_risk" : "ok"),
      window: s.window || "30d",
    }));
  }, [slos]);

  const sloCols = [
    { key: "id", label: "SLO" },
    { key: "service", label: "Service" },
    { key: "target", label: "Target" },
    { key: "latency", label: "Latency" },
    { key: "budget", label: "Error Budget" },
    { key: "window", label: "Window" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge tone={toneHealth(r.status === "ok" ? "healthy" : "degraded")}>
          {r.status}
        </Badge>
      ),
    },
  ];

  const incidentRows = useMemo(() => {
    return (incidents || []).map((i, idx) => ({
      ...i,
      id: i.id || `INC-${800 + idx}`,
      type:
        i.type ||
        (idx % 3 === 0
          ? "Outage"
          : idx % 3 === 1
          ? "Export Anomaly"
          : "Latency Spike"),
      severity:
        i.severity ||
        (idx % 3 === 0 ? "High" : idx % 3 === 1 ? "Medium" : "Low"),
      status:
        i.status ||
        (idx % 4 === 0
          ? "open"
          : idx % 4 === 1
          ? "escalated"
          : idx % 4 === 2
          ? "open"
          : "closed"),
      owner: i.owner || (idx % 2 ? "ops_center" : "platform_team"),
      updated: i.updated || (idx % 2 ? "Today 15:03" : "Today 12:12"),
      service: i.service || (idx % 2 ? "utilities-core" : "search-bff"),
    }));
  }, [incidents]);

  const incidentCols = [
    { key: "id", label: "Incident" },
    { key: "service", label: "Service" },
    { key: "type", label: "Type" },
    {
      key: "severity",
      label: "Severity",
      render: (r) => (
        <Badge
          tone={toneHealth(
            r.severity === "High"
              ? "critical"
              : r.severity === "Medium"
              ? "degraded"
              : "healthy"
          )}
        >
          {r.severity}
        </Badge>
      ),
    },
    { key: "owner", label: "Owner" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneIncident(r.status)}>{r.status}</Badge>,
    },
    { key: "updated", label: "Updated" },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setDetail({ type: "incident", ...r })}
          >
            Open
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenRunbook(true)}
          >
            Runbook
          </Button>
        </div>
      ),
    },
  ];

  const alertRows = useMemo(() => {
    return (alerts || []).map((a, idx) => ({
      ...a,
      id: a.id || `ALERT-${9000 + idx}`,
      name:
        a.name ||
        (idx % 3 === 0
          ? "Latency > SLO"
          : idx % 3 === 1
          ? "CDC Lag > Threshold"
          : "Export Policy Violation"),
      state: a.state || (idx % 4 === 0 ? "firing" : "ok"),
      service: a.service || (idx % 2 ? "search-bff" : "wallet-core"),
      severity: a.severity || (idx % 2 ? "P1" : "P2"),
      created: a.created || (idx % 2 ? "Today 14:44" : "Today 12:31"),
    }));
  }, [alerts]);

  const alertCols = [
    { key: "id", label: "Alert" },
    { key: "name", label: "Name" },
    { key: "service", label: "Service" },
    {
      key: "severity",
      label: "Severity",
      render: (r) => (
        <Badge tone={r.severity === "P1" ? "warn" : "neutral"}>
          {r.severity}
        </Badge>
      ),
    },
    {
      key: "state",
      label: "State",
      render: (r) => (
        <Badge tone={toneHealth(r.state === "ok" ? "healthy" : "degraded")}>
          {r.state}
        </Badge>
      ),
    },
    { key: "created", label: "Created" },
  ];

  const siemRows = useMemo(() => {
    return (siem || []).map((e, idx) => ({
      ...e,
      id: e.id || `SIEM-${6000 + idx}`,
      type:
        e.type ||
        (idx % 3 === 0
          ? "Access Spike"
          : idx % 3 === 1
          ? "Policy Block"
          : "DLP Hit"),
      severity:
        e.severity ||
        (idx % 3 === 0 ? "High" : idx % 3 === 1 ? "Medium" : "Low"),
      actor:
        e.actor || (idx % 2 ? "service_account:exporter" : "user:auditor_role"),
      time: e.time || (idx % 2 ? "Today 15:00" : "Today 12:40"),
      note:
        e.note || "Event recorded with evidence pointers and correlation ID.",
    }));
  }, [siem]);

  const siemCols = [
    { key: "id", label: "Event" },
    { key: "type", label: "Type" },
    {
      key: "severity",
      label: "Severity",
      render: (r) => (
        <Badge
          tone={toneHealth(
            r.severity === "High"
              ? "critical"
              : r.severity === "Medium"
              ? "degraded"
              : "healthy"
          )}
        >
          {r.severity}
        </Badge>
      ),
    },
    { key: "actor", label: "Actor" },
    { key: "time", label: "Time" },
    { key: "note", label: "Note" },
  ];

  return (
    <>
      <TopBar
        title="Monitoring"
        subtitle="Service health, SLOs, incidents, alerts, and SIEM signals — connected to runbooks + audit-grade response (L4 + ops surfaces)"
        primaryLabel="Create Incident"
        onPrimary={() => setOpenIncident(true)}
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenSlo(true)}>
              SLO Settings
            </Button>
            <Button variant="secondary" onClick={() => setOpenRunbook(true)}>
              Runbooks
            </Button>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Ops Snapshot"
          subtitle="Real metrics used by teams"
          right={<Sparkline data={[8, 9, 9, 10, 11, 11, 12, 12, 13, 14]} />}
        >
          <div className="statGrid">
            {stats.map((s) => (
              <Stat
                key={s.label}
                label={s.label}
                value={s.value}
                delta={s.delta}
              />
            ))}
          </div>
          <Divider />
          <div className="muted">
            Monitoring is tied to action: incidents create workflows, runbooks
            guide response, and audit ledger records decisions.
          </div>
        </Card>

        <Card
          title="Core Telemetry"
          subtitle="Latency, errors, and availability"
          right={<Badge tone="neutral">Last 10</Badge>}
        >
          <LineChart series={series} />
          <Divider />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "warn",
                  title: "Correlation",
                  msg: "Ran correlation: alerts → incidents → audit entries → data pipeline changes.",
                })
              }
            >
              Correlate Events
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Ops Report",
                  msg: "Generated ops report: uptime, incident time-to-resolve, SLO budget usage.",
                })
              }
            >
              Ops Report
            </Button>
          </div>
        </Card>

        <Card
          title="Secure-by-Default Ops"
          subtitle="What makes this gov-grade"
          right={<Badge tone="good">Gov Mode</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>SIEM Integration:</b> security events correlate to incidents
              and exports.
            </div>
            <div>
              <b>Audit Ledger:</b> major actions (exports, approvals, changes)
              become audit entries.
            </div>
            <div>
              <b>Runbooks:</b> response steps are standardized and defensible.
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Operations Console</div>
            <div className="cardSub">
              Services, SLOs, incidents, alerts, and SIEM
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "overview", label: "Services" },
                { id: "slos", label: "SLOs" },
                { id: "incidents", label: "Incidents" },
                { id: "alerts", label: "Alerts" },
                { id: "siem", label: "SIEM" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "overview" ? (
            <Table columns={serviceCols} rows={serviceRows} />
          ) : null}
          {tab === "slos" ? <Table columns={sloCols} rows={sloRows} /> : null}
          {tab === "incidents" ? (
            <Table columns={incidentCols} rows={incidentRows} />
          ) : null}
          {tab === "alerts" ? (
            <Table columns={alertCols} rows={alertRows} />
          ) : null}
          {tab === "siem" ? <Table columns={siemCols} rows={siemRows} /> : null}
        </div>
      </div>

      {/* Runbook */}
      <Modal
        open={openRunbook}
        onClose={() => setOpenRunbook(false)}
        title="Runbook"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => setOpenRunbook(false)}>
              Close
            </Button>
          </div>
        }
      >
        <TextArea
          rows={14}
          defaultValue={
            "Runbook: Latency Spike (Search / BFF)\n1) Confirm alert scope and affected tenants\n2) Check recent deploys and config changes\n3) Verify pipeline lag and cache health\n4) Enable protective throttling if necessary\n5) Open incident with owner and SLA timers\n6) Generate audit note and attach evidence\n7) Rollback or mitigate\n8) Close with attestation and exportable incident pack"
          }
        />
      </Modal>

      {/* Incident Create */}
      <Modal
        open={openIncident}
        onClose={() => setOpenIncident(false)}
        title="Create Incident"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenIncident(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "warn",
                  title: "Incident Created",
                  msg: "Incident created with SLA timers, evidence capture, and runbook link.",
                });
                setOpenIncident(false);
              }}
            >
              Create
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input
            label="Title"
            placeholder="e.g., Utilities API latency spike"
          />
          <Select
            label="Severity"
            value={"Medium"}
            onChange={() => {}}
            options={[
              { value: "Low", label: "Low" },
              { value: "Medium", label: "Medium" },
              { value: "High", label: "High" },
            ]}
          />
          <Input label="Service" placeholder="utilities-core" />
          <Input label="Owner" placeholder="ops_center" />
        </div>
        <Divider />
        <TextArea
          label="Notes"
          rows={8}
          placeholder="Describe symptoms, alert IDs, affected users, and initial containment..."
        />
      </Modal>

      {/* SLO */}
      <Modal
        open={openSlo}
        onClose={() => setOpenSlo(false)}
        title="SLO Settings"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenSlo(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "SLO Updated",
                  msg: "SLO updated and versioned. Approval gate queued for production enforcement.",
                });
                setOpenSlo(false);
              }}
            >
              Save + Queue Approval
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input label="Service" placeholder="permits-core" />
          <Input label="Availability Target" placeholder="99.9%" />
          <Input label="Latency Target" placeholder="250ms" />
          <Select
            label="Window"
            value={"30d"}
            onChange={() => {}}
            options={[
              { value: "7d", label: "7d" },
              { value: "30d", label: "30d" },
              { value: "90d", label: "90d" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Notes"
          rows={6}
          placeholder="Explain reason for change and expected impact on alerts/runbooks..."
        />
      </Modal>

      {/* Detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`${detail?.type === "incident" ? "Incident" : "Service"} Detail`}
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setDetail(null)}>
              Close
            </Button>
            <Button
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Evidence Pack",
                  msg: "Generated evidence pack: events, logs, changes, approvals, and audit entries.",
                })
              }
            >
              Evidence Pack
            </Button>
          </div>
        }
      >
        {detail ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Card title="Summary" subtitle="What responders see first">
              <TextArea
                rows={10}
                defaultValue={
                  detail.type === "incident"
                    ? `Incident ${detail.id}\nService: ${detail.service}\nType: ${detail.type}\nSeverity: ${detail.severity}\nStatus: ${detail.status}\nOwner: ${detail.owner}\n\nResponse:\n- Containment steps\n- Investigation notes\n- Mitigation/rollback\n- Attestation + audit pack`
                    : `Service: ${detail.name}\nDomain: ${detail.domain}\nRegion: ${detail.region}\nVersion: ${detail.version}\nSLO: ${detail.slo}\nHealth: ${detail.health}\n\nNotes:\n- Recent deploy and config changes\n- Current alert state\n- Dependency health\n- Runbook links`
                }
              />
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() => setOpenRunbook(true)}
                >
                  Runbook
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Escalate",
                      msg: "Escalation created: on-call + leadership notification.",
                    })
                  }
                >
                  Escalate
                </Button>
                <Button
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Close Plan",
                      msg: "Prepared closure plan with attestation and exportable incident packet.",
                    })
                  }
                >
                  Close Plan
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
