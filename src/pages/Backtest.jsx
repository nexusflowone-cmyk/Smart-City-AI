// src/pages/Backtest.jsx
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

function toneForStatus(s) {
  const v = String(s || "").toLowerCase();
  if (v.includes("running") || v.includes("queued")) return "warn";
  if (v.includes("failed")) return "bad";
  if (v.includes("complete") || v.includes("ready") || v.includes("published"))
    return "good";
  return "neutral";
}

function toneForRisk(r) {
  const v = String(r || "").toLowerCase();
  if (v.includes("high")) return "bad";
  if (v.includes("medium")) return "warn";
  return "good";
}

export default function Backtest({ data }) {
  const [tab, setTab] = useState("runs");
  const [openNewRun, setOpenNewRun] = useState(false);
  const [openCompare, setOpenCompare] = useState(false);
  const [openDetails, setOpenDetails] = useState(null);
  const [openPublish, setOpenPublish] = useState(false);

  const twin = data.digitalTwin || {};
  const runs = twin.runs || [];
  const models = twin.models || [];
  const scenarios = twin.scenarioLibrary || data.planning?.scenarios || [];
  const kpis = twin.kpis || data.planning?.cityKpis || [];

  const runSeries = useMemo(() => {
    // A realistic “multi-metric” simulation output trend
    const base = [22, 21, 21, 20, 19, 18, 18, 17, 16, 16].map((v, i) => ({
      x: i,
      value: v,
    }));
    const alt1 = base.map((d) => ({ ...d, value: Math.max(1, d.value - 2) }));
    const alt2 = base.map((d) => ({ ...d, value: Math.max(1, d.value + 3) }));
    const alt3 = base.map((d) => ({ ...d, value: Math.max(1, d.value - 5) }));
    return [
      { name: "Congestion Index", data: base },
      { name: "Emergency Response ETA", data: alt1 },
      { name: "CapEx Pressure", data: alt2 },
      { name: "Permit Cycle Days", data: alt3 },
    ];
  }, []);

  const opsCards = useMemo(() => {
    const live = data.liveStatus || {};
    return [
      {
        label: "Twin Health",
        value: live.system === "OK" ? "Healthy" : "Degraded",
        tone: live.system === "OK" ? "good" : "warn",
        note: "Adapters, streams, and models continuously validate inputs and publish quality signals.",
      },
      {
        label: "Adapters Connected",
        value: String(twin.adaptersConnected ?? 12),
        tone: "neutral",
        note: "GIS, utilities telemetry, mobility, case management, permits, payments, and incident feeds.",
      },
      {
        label: "Queued Runs",
        value: String(twin.queuedRuns ?? 3),
        tone: (twin.queuedRuns ?? 0) > 5 ? "warn" : "neutral",
        note: "Queued runs are prioritized by policy and operational urgency (e.g., outage impact).",
      },
      {
        label: "Published Briefs",
        value: String(twin.publishedBriefs ?? 18),
        tone: "good",
        note: "Each brief is reproducible: baseline snapshot + assumptions + model version + outputs.",
      },
    ];
  }, [
    data.liveStatus,
    twin.adaptersConnected,
    twin.queuedRuns,
    twin.publishedBriefs,
  ]);

  const runRows = useMemo(() => {
    // Add realistic fields (what an operator expects)
    return runs.map((r, idx) => ({
      ...r,
      baseline: r.baseline || (idx % 2 ? "Last Week Lock" : "Latest Lock"),
      region:
        r.region ||
        (idx % 3 === 0
          ? "City Core"
          : idx % 3 === 1
          ? "Sector 7"
          : "Metro Ring"),
      modelVersion: r.modelVersion || `MODEL-${100 + idx}.v${1 + (idx % 4)}`,
      risk:
        r.risk || (idx % 3 === 0 ? "Low" : idx % 3 === 1 ? "Medium" : "High"),
      evidencePack: r.evidencePack || `DT-EVP-${8200 + idx}`,
      publishState:
        r.publishState || (r.status === "complete" ? "ready" : "draft"),
      owner: r.owner || (idx % 2 ? "twin_ops" : "planning_lead"),
      costDelta: r.costDelta || (idx % 2 ? "+$1.2M" : "+$320K"),
      kpiDelta: r.kpiDelta || (idx % 2 ? "-8% congestion" : "-3% response ETA"),
      updated: r.updated || (idx % 2 ? "Today 14:42" : "Today 12:18"),
    }));
  }, [runs]);

  const runCols = [
    { key: "id", label: "Run" },
    { key: "scenarioId", label: "Scenario" },
    { key: "region", label: "Region" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneForStatus(r.status)}>{r.status}</Badge>,
    },
    { key: "modelVersion", label: "Model" },
    {
      key: "risk",
      label: "Risk",
      render: (r) => <Badge tone={toneForRisk(r.risk)}>{r.risk}</Badge>,
    },
    { key: "kpiDelta", label: "KPI Delta" },
    { key: "costDelta", label: "Cost Delta" },
    { key: "updated", label: "Updated" },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenDetails(r)}
          >
            Open
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setOpenCompare(true);
              window.__toast?.({
                tone: "good",
                title: "Compare Mode",
                msg: "Compare mode opened. Choose baseline and two runs to compute KPI deltas and confidence notes.",
              });
            }}
          >
            Compare
          </Button>
        </div>
      ),
    },
  ];

  const modelCols = [
    { key: "id", label: "Model" },
    { key: "domain", label: "Domain" },
    { key: "version", label: "Version" },
    { key: "owner", label: "Owner" },
    { key: "lastValidated", label: "Validated" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneForStatus(r.status)}>{r.status}</Badge>,
    },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Model Snapshot",
                msg: `Created snapshot for ${r.id} (${r.version}). Linked to governance approvals.`,
              })
            }
          >
            Snapshot
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Request Approval",
                msg: `Queued approval gate for model change: ${r.id} → Legal + Planning Lead.`,
              })
            }
          >
            Approval Gate
          </Button>
        </div>
      ),
    },
  ];

  const scenarioCols = [
    { key: "id", label: "Scenario" },
    { key: "name", label: "Name" },
    { key: "impact", label: "Impact" },
    { key: "cost", label: "Cost" },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenNewRun(true)}
          >
            Run
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Evidence Pack Stub",
                msg: `Prepared evidence pack stub for scenario ${r.id}: data sources + assumptions + consultation links.`,
              })
            }
          >
            Evidence Pack
          </Button>
        </div>
      ),
    },
  ];

  const kpiCols = [
    { key: "label", label: "KPI" },
    { key: "value", label: "Current" },
    { key: "target", label: "Target" },
    { key: "owner", label: "Owner" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge tone={r.status === "off_track" ? "warn" : "good"}>
          {r.status}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <TopBar
        title="OmniWorld AI — Digital Twin Simulation Hub"
        subtitle="City-wide what-if simulations, reproducible baselines, model registry, and publishable Ops briefs (L17)"
        primaryLabel="New Run"
        onPrimary={() => setOpenNewRun(true)}
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenCompare(true)}>
              Compare Runs
            </Button>
            <Badge tone="neutral">Twin</Badge>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Twin Ops Snapshot"
          subtitle="Health, adapters, run queue, briefs"
          right={<Badge tone="neutral">Live</Badge>}
        >
          <div className="statGrid">
            {opsCards.map((c) => (
              <Stat key={c.label} label={c.label} value={c.value} />
            ))}
          </div>
          <Divider />
          <div className="muted">
            Runs are governed: every simulation links to baseline snapshots,
            model versions, assumptions, and evidence packs.
          </div>
        </Card>

        <Card
          title="Simulation Output Trend"
          subtitle="Multi-metric output sample"
          right={<Sparkline data={[7, 7, 8, 8, 9, 9, 10, 10, 11, 11]} />}
        >
          <LineChart series={runSeries} />
          <Divider />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Confidence Report",
                  msg: "Generated confidence report: data quality + model stability + scenario sensitivity.",
                })
              }
            >
              Confidence Report
            </Button>
            <Button variant="secondary" onClick={() => setOpenPublish(true)}>
              Publish Ops Brief
            </Button>
          </div>
        </Card>

        <Card
          title="Defensible Planning"
          subtitle="Evidence + audit posture"
          right={<Badge tone="good">Gov Mode</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Reproducibility:</b> baseline lock + model version + parameters
              + outputs.
            </div>
            <div>
              <b>Audit:</b> publish gates, signatures, immutable ledger entries,
              FOIA-ready exports.
            </div>
            <div>
              <b>Safety:</b> prevents “black box planning” by enforcing
              provenance + review workflows.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Baseline Lock",
                    msg: "Locked baseline snapshot for city-wide data sources and KPIs.",
                  })
                }
              >
                Lock Baseline
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "warn",
                    title: "Governance Gate",
                    msg: "Opened governance gate: Planning Lead + Legal + Finance for publication.",
                  })
                }
              >
                Open Governance Gate
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Simulation Console</div>
            <div className="cardSub">
              Runs, scenario library, model registry, and KPI catalog
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "runs", label: "Runs" },
                { id: "scenarios", label: "Scenario Library" },
                { id: "models", label: "Models" },
                { id: "kpis", label: "KPI Catalog" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "runs" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenNewRun(true)}>
                  Queue New Run
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Run Queue",
                      msg: "Opened run queue: priority, resource caps, and policy-based scheduling.",
                    })
                  }
                >
                  View Queue Policy
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Export",
                      msg: "Exported simulation run ledger with evidence pack references.",
                    })
                  }
                >
                  Export Run Ledger
                </Button>
              </div>
              <Table columns={runCols} rows={runRows} />
            </>
          ) : null}

          {tab === "scenarios" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenNewRun(true)}>
                  Run Scenario
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Scenario Import",
                      msg: "Imported scenarios from CitiPlan AI scenario library (governed).",
                    })
                  }
                >
                  Import from CitiPlan
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Geo Artifacts",
                      msg: "Generated geo artifacts pack: zones, corridors, overlays (mock).",
                    })
                  }
                >
                  Generate Geo Pack
                </Button>
              </div>
              <Table columns={scenarioCols} rows={scenarios} />
            </>
          ) : null}

          {tab === "models" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Model Registry",
                      msg: "Opened model registry: versions, owners, validation checks.",
                    })
                  }
                >
                  Registry
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Validation",
                      msg: "Queued full validation: drift checks, adapter integrity, data quality.",
                    })
                  }
                >
                  Run Validation
                </Button>
              </div>
              <Table columns={modelCols} rows={models} />
            </>
          ) : null}

          {tab === "kpis" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "KPI Publish",
                      msg: "Published KPI catalog to executive dashboard with RBAC controls.",
                    })
                  }
                >
                  Publish to Exec
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "KPI Rules",
                      msg: "Opened KPI computation rules with versioning and approvals.",
                    })
                  }
                >
                  KPI Rules
                </Button>
              </div>
              <Table columns={kpiCols} rows={kpis} />
            </>
          ) : null}
        </div>
      </div>

      {/* New Run */}
      <Modal
        open={openNewRun}
        onClose={() => setOpenNewRun(false)}
        title="Queue New Digital Twin Run"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenNewRun(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Run Queued",
                  msg: "Simulation run queued: baseline lock → model selection → execution → results catalog → evidence pack → publish gate.",
                });
                setOpenNewRun(false);
              }}
            >
              Queue Run
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Scenario"
            value={scenarios?.[0]?.id || "SCN-01"}
            onChange={() => {}}
            options={(scenarios || [])
              .slice(0, 8)
              .map((s) => ({ value: s.id, label: `${s.id} — ${s.name}` }))}
          />
          <Select
            label="Baseline Snapshot"
            value={"Latest Lock"}
            onChange={() => {}}
            options={[
              { value: "Latest Lock", label: "Latest (Lock Now)" },
              { value: "Last Week Lock", label: "Last Week (Locked)" },
              { value: "Last Month Lock", label: "Last Month (Locked)" },
            ]}
          />
          <Select
            label="Region"
            value={"City Core"}
            onChange={() => {}}
            options={[
              { value: "City Core", label: "City Core" },
              { value: "Sector 7", label: "Sector 7" },
              { value: "Metro Ring", label: "Metro Ring" },
            ]}
          />
          <Select
            label="Compute Mode"
            value={"Standard"}
            onChange={() => {}}
            options={[
              { value: "Standard", label: "Standard" },
              { value: "Conservative", label: "Conservative" },
              { value: "Aggressive", label: "Aggressive" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Assumptions / Notes"
          placeholder="Document assumptions, constraints, and what the run is trying to answer..."
          rows={6}
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Every run writes provenance: inputs, adapters, data quality, model
          version, parameters, and outputs — enabling defensible decisions.
        </div>
      </Modal>

      {/* Compare */}
      <Modal
        open={openCompare}
        onClose={() => setOpenCompare(false)}
        title="Compare Runs"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenCompare(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Comparison Generated",
                  msg: "Generated run comparison: KPI deltas + confidence notes + cost impacts + publishable summary.",
                });
                setOpenCompare(false);
              }}
            >
              Generate Comparison
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Baseline"
            value={"Latest Lock"}
            onChange={() => {}}
            options={[
              { value: "Latest Lock", label: "Latest Lock" },
              { value: "Last Week Lock", label: "Last Week Lock" },
              { value: "Last Month Lock", label: "Last Month Lock" },
            ]}
          />
          <Select
            label="Primary KPI"
            value={"Congestion Index"}
            onChange={() => {}}
            options={[
              { value: "Congestion Index", label: "Congestion Index" },
              {
                value: "Emergency Response ETA",
                label: "Emergency Response ETA",
              },
              { value: "Permit Cycle Days", label: "Permit Cycle Days" },
              { value: "CapEx Pressure", label: "CapEx Pressure" },
            ]}
          />
          <Select
            label="Run A"
            value={runRows?.[0]?.id || "RUN-01"}
            onChange={() => {}}
            options={runRows
              .slice(0, 10)
              .map((r) => ({ value: r.id, label: `${r.id} — ${r.kpiDelta}` }))}
          />
          <Select
            label="Run B"
            value={runRows?.[1]?.id || "RUN-02"}
            onChange={() => {}}
            options={runRows
              .slice(0, 10)
              .map((r) => ({ value: r.id, label: `${r.id} — ${r.kpiDelta}` }))}
          />
        </div>
        <Divider />
        <div className="muted">
          Comparison output includes: KPI delta table, confidence score, cost
          deltas, risk notes, and a publishable “Ops brief” summary.
        </div>
      </Modal>

      {/* Details */}
      <Modal
        open={!!openDetails}
        onClose={() => setOpenDetails(null)}
        title={`Run Detail — ${openDetails?.id || ""}`}
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenDetails(null)}>
              Close
            </Button>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button variant="secondary" onClick={() => setOpenPublish(true)}>
                Publish Brief
              </Button>
              <Button
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Evidence Pack",
                    msg: "Updated evidence pack: inputs, assumptions, outputs, and decision memo stub.",
                  })
                }
              >
                Update Evidence Pack
              </Button>
            </div>
          </div>
        }
      >
        {openDetails ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              className="grid"
              style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}
            >
              <Card title="Run" subtitle="Identity + status">
                <div>
                  <span className="muted">Status</span>
                  <br />
                  <Badge tone={toneForStatus(openDetails.status)}>
                    {openDetails.status}
                  </Badge>
                </div>
                <Divider />
                <div>
                  <span className="muted">Scenario</span>
                  <br />
                  <b>{openDetails.scenarioId}</b>
                </div>
                <div>
                  <span className="muted">Region</span>
                  <br />
                  <b>{openDetails.region}</b>
                </div>
              </Card>
              <Card title="Provenance" subtitle="Baseline + model">
                <div>
                  <span className="muted">Baseline</span>
                  <br />
                  <b>{openDetails.baseline}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Model Version</span>
                  <br />
                  <b>{openDetails.modelVersion}</b>
                </div>
                <div>
                  <span className="muted">Owner</span>
                  <br />
                  <b>{openDetails.owner}</b>
                </div>
              </Card>
              <Card title="Outputs" subtitle="Deltas + risk">
                <div>
                  <span className="muted">KPI Delta</span>
                  <br />
                  <b>{openDetails.kpiDelta}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Cost Delta</span>
                  <br />
                  <b>{openDetails.costDelta}</b>
                </div>
                <div>
                  <span className="muted">Risk</span>
                  <br />
                  <Badge tone={toneForRisk(openDetails.risk)}>
                    {openDetails.risk}
                  </Badge>
                </div>
              </Card>
            </div>

            <Card
              title="Ops Notes"
              subtitle="What an operator sees during briefing prep"
              right={<Badge tone="neutral">{openDetails.publishState}</Badge>}
            >
              <TextArea
                label="Briefing Notes"
                rows={8}
                defaultValue={
                  "Summary:\n- This run compares baseline vs scenario.\n- KPI improvements are within acceptable variance.\n\nOperational Notes:\n- Mobility impacts concentrated in City Core corridors.\n- Utility outage risk unchanged.\n\nGovernance:\n- Evidence pack attached.\n- Publish requires Planning Lead + Legal sign-off."
                }
              />
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Signature Gate",
                      msg: "Signature gate requested: Planning Lead + Legal + Finance (if cost delta > threshold).",
                    })
                  }
                >
                  Request Signatures
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Export Pack",
                      msg: "Prepared export pack: KPIs, assumptions, sources, outputs, confidence report.",
                    })
                  }
                >
                  Prepare Export Pack
                </Button>
                <Button onClick={() => setOpenPublish(true)}>Publish</Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>

      {/* Publish */}
      <Modal
        open={openPublish}
        onClose={() => setOpenPublish(false)}
        title="Publish Ops Brief"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenPublish(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Brief Published",
                  msg: "Ops brief published to executive dashboard. Evidence pack linked. Audit ledger updated.",
                });
                setOpenPublish(false);
              }}
            >
              Publish Brief
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Audience"
            value={"Executive Dashboard"}
            onChange={() => {}}
            options={[
              { value: "Executive Dashboard", label: "Executive Dashboard" },
              { value: "Operations Center", label: "Operations Center" },
              { value: "Planning Committee", label: "Planning Committee" },
              {
                value: "Public Consultation (sanitized)",
                label: "Public Consultation (sanitized)",
              },
            ]}
          />
          <Select
            label="Redaction Policy"
            value={"Standard Gov Redaction"}
            onChange={() => {}}
            options={[
              {
                value: "Standard Gov Redaction",
                label: "Standard Gov Redaction",
              },
              { value: "Strict (FOIA-ready)", label: "Strict (FOIA-ready)" },
              {
                value: "Internal Only (no redaction)",
                label: "Internal Only (no redaction)",
              },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Publication Summary"
          rows={8}
          defaultValue={
            "This brief summarizes simulation outputs, KPI deltas, and recommended actions.\n\nIncluded:\n- Baseline snapshot reference\n- Model version + validation timestamp\n- Confidence report\n- Evidence pack ID\n- Change control + signatures"
          }
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Publishing writes audit ledger entries and ensures access policies
          (RBAC/ABAC) are enforced on the brief and all artifacts.
        </div>
      </Modal>
    </>
  );
}
