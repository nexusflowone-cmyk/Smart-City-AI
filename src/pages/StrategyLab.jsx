// src/pages/StrategyLab.jsx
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
} from "../ui";

function impactTone(impact) {
  if (impact === "High") return "warn";
  if (impact === "Medium") return "neutral";
  return "good";
}

export default function StrategyLab({ data }) {
  const [tab, setTab] = useState("scenarios");
  const [openNew, setOpenNew] = useState(false);
  const [openRun, setOpenRun] = useState(false);
  const [selected, setSelected] = useState(null);

  const scenarios = data.planning.scenarios || [];
  const cityKpis = data.planning.cityKpis || [];

  const series = useMemo(() => {
    // simulate scenario KPI results trend
    const base = [10, 11, 12, 12, 13, 14, 13, 14, 15, 16].map((v, i) => ({
      x: i,
      value: v,
    }));
    const alt = base.map((d) => ({ ...d, value: Math.max(1, d.value - 2) }));
    const cost = base.map((d) => ({ ...d, value: Math.max(1, d.value + 3) }));
    return [
      { name: "Mobility Delay Index", data: base },
      { name: "Permit Cycle Time", data: alt },
      { name: "CapEx Pressure", data: cost },
    ];
  }, []);

  const cols = [
    { key: "id", label: "Scenario" },
    { key: "name", label: "Name" },
    {
      key: "impact",
      label: "Impact",
      render: (r) => <Badge tone={impactTone(r.impact)}>{r.impact}</Badge>,
    },
    { key: "cost", label: "Cost" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge
          tone={
            r.status === "simulating"
              ? "warn"
              : r.status === "ready"
              ? "good"
              : "neutral"
          }
        >
          {r.status}
        </Badge>
      ),
    },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button size="sm" variant="secondary" onClick={() => setSelected(r)}>
            Open
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenRun(true)}
          >
            Run
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <TopBar
        title="CitiPlan AI — Urban Planning & Simulators"
        subtitle="Scenario planning, capital improvement modeling, GIS-linked artifacts, and evidence-based planning outputs (L15)"
        primaryLabel="New Scenario"
        onPrimary={() => setOpenNew(true)}
        right={<Badge tone="neutral">Simulation Orchestrator</Badge>}
      />

      <div className="grid grid-3">
        <Card
          title="Planning KPIs"
          subtitle="Derived from operational telemetry + simulation outputs"
          right={<Sparkline data={[9, 9, 10, 10, 11, 12, 11, 12, 12, 13]} />}
        >
          <div className="statGrid">
            {cityKpis.slice(0, 3).map((k) => (
              <Stat key={k.label} label={k.label} value={k.value} />
            ))}
          </div>
          <Divider />
          <div className="muted">
            In production, these KPIs are computed from digital twin outputs and
            reconciled against current operational baselines.
          </div>
        </Card>

        <Card
          title="Scenario Output Trend"
          subtitle="Compare planning effects across KPIs"
          right={<Badge tone="neutral">What-if</Badge>}
        >
          <LineChart series={series} />
          <Divider />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Baseline Locked",
                  msg: "Locked baseline data snapshot (policy-governed) for reproducible comparisons.",
                })
              }
            >
              Lock Baseline Snapshot
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "warn",
                  title: "Cost Gate",
                  msg: "Enabled CapEx guardrail gate: budgets + procurement dependencies.",
                })
              }
            >
              Enable Cost Guardrails
            </Button>
          </div>
        </Card>

        <Card
          title="Evidence & Defensibility"
          subtitle="How planning becomes legally and politically defensible"
          right={<Badge tone="good">Evidence Packs</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Evidence pack:</b> assumptions, data sources, models, outputs,
              and stakeholder feedback.
            </div>
            <div>
              <b>Public consultation:</b> link scenarios to CommunitySphere
              feedback and petitions.
            </div>
            <div>
              <b>Audit:</b> all changes to models/rules are versioned and
              approved.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Evidence Pack",
                    msg: "Prepared evidence pack template with citations and redaction policies.",
                  })
                }
              >
                Create Evidence Pack
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Publish Brief",
                    msg: "Generated executive brief with KPIs and recommended actions.",
                  })
                }
              >
                Generate Exec Brief
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Planning Console</div>
            <div className="cardSub">
              Scenario library, simulators, capital improvement planning, and
              geo artifacts
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "scenarios", label: "Scenarios" },
                { id: "cip", label: "Capital Plan (CIP)" },
                { id: "models", label: "Models & Assumptions" },
                { id: "publish", label: "Publish & Consultation" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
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
                <Button variant="secondary" onClick={() => setOpenRun(true)}>
                  Run Selected
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Scenario Compare",
                      msg: "Opened scenario compare view with KPI deltas and confidence notes.",
                    })
                  }
                >
                  Compare Scenarios
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "GIS Artifacts",
                      msg: "Generated geo artifacts pack for zoning overlay and corridor impacts (mock).",
                    })
                  }
                >
                  Generate Geo Artifacts
                </Button>
              </div>
              <Table columns={cols} rows={scenarios} />
            </>
          ) : null}

          {tab === "cip" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Capital Improvement Plan:</b> connect projects to budgets,
                procurement, and work order pipelines.
              </div>
              <div className="muted">
                CIP projects can flow directly into InfraNet execution and
                Finance approvals.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "CIP Draft",
                      msg: "Created CIP draft: priorities, budgets, and timeline dependencies.",
                    })
                  }
                >
                  Create CIP Draft
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Budget Gate",
                      msg: "Enabled budget gate checks: program limits and procurement constraints.",
                    })
                  }
                >
                  Enable Budget Gate
                </Button>
              </div>
            </div>
          ) : null}

          {tab === "models" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Model registry:</b> versioned assumptions, datasets, and
                simulation parameters.
              </div>
              <div className="muted">
                Changes require approvals and are logged for audit and
                reproducibility.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Model Version",
                      msg: "Created new model version with changelog and rollback.",
                    })
                  }
                >
                  Create Version
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Approval Gate",
                      msg: "Queued approval gate: Planning Lead + Legal + Finance.",
                    })
                  }
                >
                  Request Approval
                </Button>
              </div>
            </div>
          ) : null}

          {tab === "publish" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Publish:</b> push scenario briefs to stakeholders and
                optionally the public consultation portal.
              </div>
              <div className="muted">
                Public feedback can be linked to evidence packs and decision
                memos.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Consultation Pack",
                      msg: "Prepared consultation pack with survey + town hall agenda.",
                    })
                  }
                >
                  Create Consultation Pack
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Publish Brief",
                      msg: "Published brief to stakeholder dashboard with access policy.",
                    })
                  }
                >
                  Publish to Stakeholders
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* New Scenario */}
      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="Create New Planning Scenario"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenNew(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Scenario Created",
                  msg: "Scenario created with baseline snapshot and evidence pack stub.",
                });
                setOpenNew(false);
              }}
            >
              Create Scenario
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input
            label="Scenario Name"
            placeholder="e.g., Transit Priority Lanes Phase 2"
          />
          <Select
            label="Domain"
            value={"Mobility"}
            onChange={() => {}}
            options={[
              { value: "Mobility", label: "Mobility" },
              { value: "Utilities", label: "Utilities" },
              { value: "Housing", label: "Housing" },
              { value: "Public Safety", label: "Public Safety" },
            ]}
          />
          <Select
            label="Impact Level"
            value={"Medium"}
            onChange={() => {}}
            options={[
              { value: "Low", label: "Low" },
              { value: "Medium", label: "Medium" },
              { value: "High", label: "High" },
            ]}
          />
          <Input label="Estimated Cost" placeholder="e.g., $2.4M" />
        </div>
        <Divider />
        <Input
          label="Key Assumptions"
          placeholder="Describe assumptions, constraints, and datasets used…"
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Smart City AI stores assumptions and results as versioned artifacts to
          support defensible planning decisions.
        </div>
      </Modal>

      {/* Run Scenario */}
      <Modal
        open={openRun}
        onClose={() => setOpenRun(false)}
        title="Run Simulation"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenRun(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Simulation Started",
                  msg: "Simulation orchestrator started. Results will publish to KPI catalog and evidence pack.",
                });
                setOpenRun(false);
              }}
            >
              Start Run
            </Button>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div>
            <b>Run configuration:</b>
          </div>
          <div
            className="grid"
            style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
          >
            <Select
              label="Baseline Snapshot"
              value={"Latest"}
              onChange={() => {}}
              options={[
                { value: "Latest", label: "Latest (locked now)" },
                { value: "Last Week", label: "Last Week" },
                { value: "Last Month", label: "Last Month" },
              ]}
            />
            <Select
              label="Confidence Mode"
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
          <div className="muted">
            Simulation results produce: KPI deltas, cost impacts, risk notes,
            and publishable briefs — all stored with provenance for
            reproducibility.
          </div>
        </div>
      </Modal>

      {/* Scenario Detail */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Scenario Detail — ${selected?.id || ""}`}
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setSelected(null)}>
              Close
            </Button>
            <Button
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Decision Memo",
                  msg: "Drafted decision memo referencing evidence pack and KPI impact.",
                })
              }
            >
              Draft Decision Memo
            </Button>
          </div>
        }
      >
        {selected ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              className="grid"
              style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}
            >
              <Card title="Scenario" subtitle="Definition">
                <div>
                  <span className="muted">Name</span>
                  <br />
                  <b>{selected.name}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Impact</span>
                  <br />
                  <Badge tone={impactTone(selected.impact)}>
                    {selected.impact}
                  </Badge>
                </div>
              </Card>
              <Card title="Cost" subtitle="Budget posture">
                <div>
                  <span className="muted">Estimated</span>
                  <br />
                  <b>{selected.cost}</b>
                </div>
                <Divider />
                <div className="muted">
                  Linked to CIP projects and procurement gates in production.
                </div>
              </Card>
              <Card title="Status" subtitle="Orchestrator state">
                <div>
                  <span className="muted">Status</span>
                  <br />
                  <Badge
                    tone={
                      selected.status === "simulating"
                        ? "warn"
                        : selected.status === "ready"
                        ? "good"
                        : "neutral"
                    }
                  >
                    {selected.status}
                  </Badge>
                </div>
                <Divider />
                <div className="muted">
                  Results catalog and KPI publishing pipeline included.
                </div>
              </Card>
            </div>

            <Card
              title="Next Actions"
              subtitle="How planning becomes execution"
            >
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "CIP Link",
                      msg: "Linked scenario to CIP draft and budget forecast.",
                    })
                  }
                >
                  Link to CIP
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Stakeholder Pack",
                      msg: "Created stakeholder pack: slides, KPIs, and consultation plan.",
                    })
                  }
                >
                  Create Stakeholder Pack
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Execution Bridge",
                      msg: "Prepared execution bridge: creates InfraNet work orders and procurement drafts.",
                    })
                  }
                >
                  Bridge to Execution
                </Button>
              </div>
              <Divider />
              <div className="muted">
                This is the power of Smart City AI: planning isn’t separate — it
                becomes governed execution with traceable money flows and audit
                trails.
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
