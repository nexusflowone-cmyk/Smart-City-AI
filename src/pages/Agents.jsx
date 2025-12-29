// src/pages/Agents.jsx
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

function toneMode(m) {
  const v = String(m || "").toLowerCase();
  if (v.includes("autopilot") || v.includes("active")) return "good";
  if (v.includes("assist") || v.includes("review")) return "warn";
  if (v.includes("disabled")) return "bad";
  return "neutral";
}

function tonePriority(p) {
  const v = String(p || "").toLowerCase();
  if (v.includes("p0") || v.includes("urgent")) return "bad";
  if (v.includes("p1") || v.includes("high")) return "warn";
  return "neutral";
}

export default function Agents({ data }) {
  const [tab, setTab] = useState("ops");
  const [openNewAgent, setOpenNewAgent] = useState(false);
  const [openPlaybook, setOpenPlaybook] = useState(false);
  const [openRun, setOpenRun] = useState(false);
  const [detail, setDetail] = useState(null);

  const a = data.agents || {};
  const opsAgents = a.opsAgents || [];
  const serviceAgents = a.serviceAgents || [];
  const planningAgents = a.planningAgents || [];
  const policyAgents = a.policyAgents || [];
  const financeAgents = a.financeAgents || [];
  const executions = a.executions || [];

  const series = useMemo(() => {
    const ex = [18, 20, 22, 21, 24, 26, 25, 27, 29, 31].map((v, i) => ({
      x: i,
      value: v,
    }));
    const ok = ex.map((d) => ({ ...d, value: Math.max(1, d.value - 5) }));
    const esc = ex.map((d) => ({ ...d, value: Math.max(1, d.value - 20) }));
    return [
      { name: "Agent Actions", data: ex },
      { name: "Auto-Resolved", data: ok },
      { name: "Escalations", data: esc },
    ];
  }, []);

  const stats = useMemo(() => {
    const total =
      opsAgents.length +
      serviceAgents.length +
      planningAgents.length +
      policyAgents.length +
      financeAgents.length;
    const active = [
      ...opsAgents,
      ...serviceAgents,
      ...planningAgents,
      ...policyAgents,
      ...financeAgents,
    ].filter(
      (x) =>
        String(x.mode || x.status)
          .toLowerCase()
          .includes("active") ||
        String(x.mode || "")
          .toLowerCase()
          .includes("autopilot")
    ).length;

    const queued = (executions || []).filter((e) =>
      String(e.status).toLowerCase().includes("queued")
    ).length;
    return [
      { label: "Agents", value: String(total || 18), delta: +5.0 },
      { label: "Active/Autopilot", value: String(active || 12), delta: +2.1 },
      {
        label: "Queued Runs",
        value: String(queued || 4),
        delta: queued ? +6.0 : -2.0,
      },
    ];
  }, [
    opsAgents,
    serviceAgents,
    planningAgents,
    policyAgents,
    financeAgents,
    executions,
  ]);

  const makeRows = (list, prefix) =>
    (list || []).map((x, idx) => ({
      ...x,
      id: x.id || `${prefix}-${100 + idx}`,
      name: x.name || `${prefix} Agent ${idx + 1}`,
      mode:
        x.mode ||
        (idx % 3 === 0 ? "autopilot" : idx % 3 === 1 ? "assist" : "review"),
      owner: x.owner || (idx % 2 ? "ops_center" : "platform_ai"),
      scope: x.scope || (idx % 2 ? "city-wide" : "district"),
      priority:
        x.priority || (idx % 4 === 0 ? "P0" : idx % 4 === 1 ? "P1" : "P2"),
      lastAction: x.lastAction || (idx % 2 ? "Today 15:07" : "Today 13:29"),
    }));

  const opsRows = useMemo(() => makeRows(opsAgents, "OPS"), [opsAgents]);
  const svcRows = useMemo(
    () => makeRows(serviceAgents, "SERVICE"),
    [serviceAgents]
  );
  const planRows = useMemo(
    () => makeRows(planningAgents, "PLAN"),
    [planningAgents]
  );
  const polRows = useMemo(
    () => makeRows(policyAgents, "POLICY"),
    [policyAgents]
  );
  const finRows = useMemo(
    () => makeRows(financeAgents, "FIN"),
    [financeAgents]
  );

  const cols = [
    { key: "id", label: "Agent" },
    { key: "name", label: "Name" },
    { key: "scope", label: "Scope" },
    {
      key: "priority",
      label: "Priority",
      render: (r) => (
        <Badge tone={tonePriority(r.priority)}>{r.priority}</Badge>
      ),
    },
    {
      key: "mode",
      label: "Mode",
      render: (r) => <Badge tone={toneMode(r.mode)}>{r.mode}</Badge>,
    },
    { key: "owner", label: "Owner" },
    { key: "lastAction", label: "Last Action" },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button size="sm" variant="secondary" onClick={() => setDetail(r)}>
            Open
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenPlaybook(true)}
          >
            Playbook
          </Button>
          <Button size="sm" onClick={() => setOpenRun(true)}>
            Run
          </Button>
        </div>
      ),
    },
  ];

  const execRows = useMemo(() => {
    return (executions || []).map((e, idx) => ({
      ...e,
      id: e.id || `RUN-${900 + idx}`,
      agentId: e.agentId || (idx % 2 ? "OPS-101" : "SERVICE-102"),
      status:
        e.status ||
        (idx % 4 === 0
          ? "queued"
          : idx % 4 === 1
          ? "running"
          : idx % 4 === 2
          ? "complete"
          : "escalated"),
      trigger: e.trigger || (idx % 2 ? "event" : "manual"),
      note: e.note || "Decision recorded with evidence and audit ledger entry.",
      time: e.time || (idx % 2 ? "Today 14:20" : "Today 12:05"),
    }));
  }, [executions]);

  const execCols = [
    { key: "id", label: "Run" },
    { key: "agentId", label: "Agent" },
    { key: "trigger", label: "Trigger" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneMode(r.status)}>{r.status}</Badge>,
    },
    { key: "time", label: "Time" },
    { key: "note", label: "Note" },
  ];

  return (
    <>
      <TopBar
        title="Agent Center"
        subtitle="Operational agents that execute playbooks, draft responses, route workflows, and escalate safely with governance (cross-domain)"
        primaryLabel="New Agent"
        onPrimary={() => setOpenNewAgent(true)}
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenPlaybook(true)}>
              Playbooks
            </Button>
            <Button variant="secondary" onClick={() => setOpenRun(true)}>
              Run Agent
            </Button>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Agent Fleet"
          subtitle="Capacity and posture"
          right={<Sparkline data={[10, 11, 11, 12, 13, 13, 14, 14, 15, 16]} />}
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
            Agents are not “free-running bots.” They operate through policy
            gates, workflow approvals, and audit-logged actions.
          </div>
        </Card>

        <Card
          title="Agent Activity"
          subtitle="Actions, auto-resolutions, escalations"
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
                  title: "Guardrails",
                  msg: "Opened guardrails: scope limits, prohibited actions, approval thresholds, audit requirements.",
                })
              }
            >
              Guardrails
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Execution Ledger",
                  msg: "Exported agent execution ledger with evidence and policy versions.",
                })
              }
            >
              Export Ledger
            </Button>
          </div>
        </Card>

        <Card
          title="Examples"
          subtitle="Realistic agent jobs in Smart City AI"
          right={<Badge tone="good">Enterprise</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Ops Agent:</b> detects outage → opens incident → creates
              InfraNet work order → notifies citizens.
            </div>
            <div>
              <b>Service Agent:</b> routes citizen case → checks eligibility →
              updates status → drafts response.
            </div>
            <div>
              <b>Planning Agent:</b> runs scenario → generates KPI deltas →
              prepares brief → routes approvals.
            </div>
            <div>
              <b>Policy Agent:</b> drafts ordinance → creates evidence pack →
              starts consultation → summarizes feedback.
            </div>
            <div>
              <b>Finance Agent:</b> flags procurement risk → opens approval gate
              → creates audit pack.
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Agent Console</div>
            <div className="cardSub">Fleet by domain and recent runs</div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "ops", label: "Ops Agents" },
                { id: "service", label: "Service Agents" },
                { id: "planning", label: "Planning Agents" },
                { id: "policy", label: "Policy Agents" },
                { id: "finance", label: "Finance Agents" },
                { id: "runs", label: "Runs" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "ops" ? <Table columns={cols} rows={opsRows} /> : null}
          {tab === "service" ? <Table columns={cols} rows={svcRows} /> : null}
          {tab === "planning" ? <Table columns={cols} rows={planRows} /> : null}
          {tab === "policy" ? <Table columns={cols} rows={polRows} /> : null}
          {tab === "finance" ? <Table columns={cols} rows={finRows} /> : null}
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
                <Button variant="secondary" onClick={() => setOpenRun(true)}>
                  Run Agent
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Escalations",
                      msg: "Filtered escalations: P0 issues + policy-blocked actions.",
                    })
                  }
                >
                  Filter Escalations
                </Button>
              </div>
              <Table columns={execCols} rows={execRows} />
            </>
          ) : null}
        </div>
      </div>

      {/* New Agent */}
      <Modal
        open={openNewAgent}
        onClose={() => setOpenNewAgent(false)}
        title="Create New Agent"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenNewAgent(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Agent Created",
                  msg: "Agent created with guardrails, scope limits, and approval thresholds.",
                });
                setOpenNewAgent(false);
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
            label="Name"
            placeholder="e.g., Utilities Outage Response Agent"
          />
          <Select
            label="Category"
            value={"Ops"}
            onChange={() => {}}
            options={[
              { value: "Ops", label: "Ops" },
              { value: "Service", label: "Service" },
              { value: "Planning", label: "Planning" },
              { value: "Policy", label: "Policy" },
              { value: "Finance", label: "Finance" },
            ]}
          />
          <Select
            label="Mode"
            value={"assist"}
            onChange={() => {}}
            options={[
              {
                value: "autopilot",
                label: "autopilot (requires strict guardrails)",
              },
              { value: "assist", label: "assist (human-in-loop)" },
              { value: "review", label: "review-only" },
            ]}
          />
          <Select
            label="Scope"
            value={"city-wide"}
            onChange={() => {}}
            options={[
              { value: "city-wide", label: "city-wide" },
              { value: "district", label: "district" },
              { value: "facility", label: "facility" },
              { value: "program", label: "program" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Playbook Summary"
          rows={10}
          defaultValue={
            "Triggers:\n- outage_detected\n- anomaly_high\n- citizen_reports_spike\n\nActions:\n- open incident\n- create work order\n- notify citizens\n- update dashboard\n\nGuardrails:\n- cannot spend funds without approvals\n- cannot publish public statements without sign-off\n- must write audit entry for each action"
          }
        />
      </Modal>

      {/* Playbook */}
      <Modal
        open={openPlaybook}
        onClose={() => setOpenPlaybook(false)}
        title="Playbook Library"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => setOpenPlaybook(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="muted">
          Playbooks define allowed actions, required evidence, approvals, and
          rollback steps.
        </div>
        <Divider />
        <TextArea
          rows={14}
          defaultValue={
            "Playbook: Outage → Citizen Alerts → Work Order\n1) Validate outage signal\n2) Correlate with telemetry + citizen cases\n3) Open incident and assign owner\n4) Create InfraNet work order\n5) Publish citizen alert (requires comms approval)\n6) Track SLA and escalate if breached\n7) Close with attestation + audit pack"
          }
        />
      </Modal>

      {/* Run */}
      <Modal
        open={openRun}
        onClose={() => setOpenRun(false)}
        title="Run Agent"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenRun(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Run Queued",
                  msg: "Agent run queued. Outputs will be policy-gated and audit-logged.",
                });
                setOpenRun(false);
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
          <Input label="Agent ID" placeholder="OPS-101" />
          <Select
            label="Trigger"
            value={"manual"}
            onChange={() => {}}
            options={[
              { value: "manual", label: "manual" },
              { value: "event", label: "event" },
              { value: "schedule", label: "schedule" },
            ]}
          />
          <Select
            label="Priority"
            value={"P1"}
            onChange={() => {}}
            options={[
              { value: "P0", label: "P0" },
              { value: "P1", label: "P1" },
              { value: "P2", label: "P2" },
            ]}
          />
          <Input
            label="Scope Target"
            placeholder="District 3 / City Core / Facility X"
          />
        </div>
        <Divider />
        <TextArea
          label="Inputs / Notes"
          rows={8}
          placeholder="Provide incident ID, case ID, outage signal, or scenario reference..."
        />
      </Modal>

      {/* Detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Agent Detail — ${detail?.id || ""}`}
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
                  tone: "warn",
                  title: "Mode Change",
                  msg: "Mode change requested. Requires governance approval and audit entry.",
                })
              }
            >
              Request Mode Change
            </Button>
          </div>
        }
      >
        {detail ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              className="grid"
              style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}
            >
              <Card title="Identity" subtitle="Name + scope">
                <div>
                  <span className="muted">Name</span>
                  <br />
                  <b>{detail.name}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Scope</span>
                  <br />
                  <b>{detail.scope}</b>
                </div>
              </Card>
              <Card title="Control" subtitle="Mode + priority">
                <div>
                  <span className="muted">Mode</span>
                  <br />
                  <Badge tone={toneMode(detail.mode)}>{detail.mode}</Badge>
                </div>
                <Divider />
                <div>
                  <span className="muted">Priority</span>
                  <br />
                  <Badge tone={tonePriority(detail.priority)}>
                    {detail.priority}
                  </Badge>
                </div>
              </Card>
              <Card title="Governance" subtitle="Safety posture">
                <div className="muted">
                  All actions require policy checks and may require approvals.
                </div>
                <Divider />
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Audit Trace",
                      msg: "Opened audit trace: actions, approvals, evidence links.",
                    })
                  }
                >
                  Audit Trace
                </Button>
              </Card>
            </div>

            <Card title="Agent Behavior" subtitle="What it will do (editable)">
              <TextArea
                rows={14}
                defaultValue={
                  "Behavior:\n- watch signals and cases\n- propose actions\n- create workflow tasks\n- escalate when policy blocks actions\n\nProhibited:\n- spending funds\n- changing residency policies\n- publishing public statements\n\nRequired evidence:\n- event correlation\n- approvals for sensitive actions\n- audit entry for each action"
                }
              />
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() => setOpenPlaybook(true)}
                >
                  Playbook
                </Button>
                <Button variant="secondary" onClick={() => setOpenRun(true)}>
                  Run
                </Button>
                <Button
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Save",
                      msg: "Saved agent definition (draft). Approval required for production activation.",
                    })
                  }
                >
                  Save Draft
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
