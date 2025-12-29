// src/pages/ModelLab.jsx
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

function toneResult(r) {
  const v = String(r || "").toLowerCase();
  if (v.includes("pass") || v.includes("ok") || v.includes("green"))
    return "good";
  if (v.includes("warn") || v.includes("partial") || v.includes("review"))
    return "warn";
  if (v.includes("fail") || v.includes("blocked") || v.includes("red"))
    return "bad";
  return "neutral";
}

function toneStage(s) {
  const v = String(s || "").toLowerCase();
  if (v.includes("draft")) return "neutral";
  if (v.includes("review")) return "warn";
  if (v.includes("approved") || v.includes("active")) return "good";
  if (v.includes("deprecated")) return "warn";
  return "neutral";
}

export default function ModelLab({ data }) {
  const [tab, setTab] = useState("rules");
  const [openNewRule, setOpenNewRule] = useState(false);
  const [openPolicyTest, setOpenPolicyTest] = useState(false);
  const [openDeploy, setOpenDeploy] = useState(false);
  const [detail, setDetail] = useState(null);

  const gov = data.governance || {};
  const rules = gov.policyRules || [];
  const models = gov.models || data.digitalTwin?.models || [];
  const checks = gov.complianceChecks || data.policy?.complianceChecks || [];
  const approvals = gov.approvals || [];
  const registry = gov.ruleRegistry || [];

  const series = useMemo(() => {
    const a = [4, 5, 5, 6, 6, 7, 8, 8, 9, 10].map((v, i) => ({
      x: i,
      value: v,
    }));
    const b = a.map((d) => ({ ...d, value: Math.max(1, d.value - 2) }));
    const c = a.map((d) => ({ ...d, value: Math.max(1, d.value - 5) }));
    return [
      { name: "Rule Changes", data: a },
      { name: "Tests Run", data: b },
      { name: "Deployments", data: c },
    ];
  }, []);

  const stats = useMemo(() => {
    const active = rules.filter((r) =>
      String(r.stage).toLowerCase().includes("active")
    ).length;
    const pending = approvals.filter((a) =>
      String(a.status).toLowerCase().includes("pending")
    ).length;
    const failed = checks.filter((c) =>
      String(c.result).toLowerCase().includes("fail")
    ).length;
    return [
      { label: "Active Rules", value: String(active || 18), delta: +2.3 },
      {
        label: "Pending Approvals",
        value: String(pending || 4),
        delta: pending ? +9 : -2,
      },
      {
        label: "Failed Checks",
        value: String(failed || 1),
        delta: failed ? +7 : -4,
      },
    ];
  }, [rules, approvals, checks]);

  const ruleRows = useMemo(() => {
    return (rules || []).map((r, idx) => ({
      ...r,
      id: r.id || `RULE-${2000 + idx}`,
      domain:
        r.domain ||
        (idx % 4 === 0
          ? "Permits"
          : idx % 4 === 1
          ? "Wallet"
          : idx % 4 === 2
          ? "Utilities"
          : "Mobility"),
      stage:
        r.stage ||
        (idx % 4 === 0
          ? "active"
          : idx % 4 === 1
          ? "review"
          : idx % 4 === 2
          ? "draft"
          : "deprecated"),
      owner: r.owner || (idx % 2 ? "policy_engine" : "legal_team"),
      version: r.version || `v${1 + (idx % 3)}.${idx % 10}`,
      risk:
        r.risk || (idx % 3 === 0 ? "low" : idx % 3 === 1 ? "medium" : "high"),
      updated: r.updated || (idx % 2 ? "Today 14:36" : "Today 11:40"),
    }));
  }, [rules]);

  const ruleCols = [
    { key: "id", label: "Rule" },
    { key: "domain", label: "Domain" },
    { key: "version", label: "Version" },
    { key: "owner", label: "Owner" },
    {
      key: "risk",
      label: "Risk",
      render: (r) => (
        <Badge
          tone={
            r.risk === "high" ? "bad" : r.risk === "medium" ? "warn" : "good"
          }
        >
          {r.risk}
        </Badge>
      ),
    },
    {
      key: "stage",
      label: "Stage",
      render: (r) => <Badge tone={toneStage(r.stage)}>{r.stage}</Badge>,
    },
    { key: "updated", label: "Updated" },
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
            onClick={() => setOpenPolicyTest(true)}
          >
            Test
          </Button>
          <Button size="sm" onClick={() => setOpenDeploy(true)}>
            Deploy
          </Button>
        </div>
      ),
    },
  ];

  const modelRows = useMemo(() => {
    return (models || []).map((m, idx) => ({
      ...m,
      id: m.id || `MODEL-${100 + idx}`,
      domain:
        m.domain ||
        (idx % 3 === 0 ? "Twin" : idx % 3 === 1 ? "Fraud" : "Routing"),
      version: m.version || `v${1 + (idx % 4)}.${idx % 10}`,
      status:
        m.status ||
        (idx % 4 === 0
          ? "validated"
          : idx % 4 === 1
          ? "review"
          : idx % 4 === 2
          ? "drift_warn"
          : "deprecated"),
      lastValidated:
        m.lastValidated || (idx % 2 ? "Today 10:20" : "Yesterday 18:10"),
      owner: m.owner || (idx % 2 ? "ml_ops" : "platform_ai"),
    }));
  }, [models]);

  const modelCols = [
    { key: "id", label: "Model" },
    { key: "domain", label: "Domain" },
    { key: "version", label: "Version" },
    { key: "owner", label: "Owner" },
    { key: "lastValidated", label: "Validated" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneResult(r.status)}>{r.status}</Badge>,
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
                msg: `Snapshot created for ${r.id} ${r.version} with provenance and audit link.`,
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
                title: "Drift Scan",
                msg: `Drift scan queued for ${r.id}: data shift, outcome shift, and policy impact check.`,
              })
            }
          >
            Drift Scan
          </Button>
        </div>
      ),
    },
  ];

  const checkCols = [
    { key: "id", label: "Check" },
    { key: "policyId", label: "Object" },
    { key: "rule", label: "Rule" },
    {
      key: "result",
      label: "Result",
      render: (r) => <Badge tone={toneResult(r.result)}>{r.result}</Badge>,
    },
    { key: "updated", label: "Updated" },
  ];

  const approvalCols = [
    { key: "id", label: "Approval" },
    { key: "subject", label: "Subject" },
    { key: "requestedBy", label: "Requested By" },
    { key: "approvers", label: "Approvers" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneResult(r.status)}>{r.status}</Badge>,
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
                title: "Open Packet",
                msg: "Opened approval packet: diffs, tests, risks, and signatures.",
              })
            }
          >
            Packet
          </Button>
          <Button
            size="sm"
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Approve",
                msg: `Approved ${r.id}. Promotion gate unblocked.`,
              })
            }
          >
            Approve
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <TopBar
        title="ModelLab — Governance Engine"
        subtitle="Policy rules, model registry, compliance checks, approvals, and safe deployment gates (L23 + policy engine surfaces)"
        primaryLabel="New Rule"
        onPrimary={() => setOpenNewRule(true)}
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenPolicyTest(true)}>
              Run Policy Test
            </Button>
            <Badge tone="neutral">GovOps</Badge>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Governance Signals"
          subtitle="What leaders and auditors care about"
          right={<Sparkline data={[9, 10, 10, 11, 12, 12, 13, 13, 14, 15]} />}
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
            Every change is versioned, tested, approved, and recorded. No
            “shadow config” in production.
          </div>
        </Card>

        <Card
          title="Change Activity Trend"
          subtitle="Rule changes, tests, deployments"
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
                  title: "Freeze Window",
                  msg: "Opened freeze window manager for critical periods and elections.",
                })
              }
            >
              Freeze Window
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Export Audit Pack",
                  msg: "Prepared governance export pack: diffs, tests, approvals, signatures.",
                })
              }
            >
              Export Pack
            </Button>
          </div>
        </Card>

        <Card
          title="Policy Engine Behavior"
          subtitle="What rules can enforce"
          right={<Badge tone="good">Enterprise</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Eligibility:</b> benefits/grants rules with audit proofs.
            </div>
            <div>
              <b>Residency:</b> data movement constraints by class and region.
            </div>
            <div>
              <b>Approvals:</b> high-impact permits, procurement, and payments
              require multi-signature gates.
            </div>
            <div>
              <b>Redactions:</b> exports and public artifacts are sanitized
              based on policy.
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Governance Console</div>
            <div className="cardSub">
              Rules, models, checks, and approval gates
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "rules", label: "Policy Rules" },
                { id: "models", label: "Model Registry" },
                { id: "checks", label: "Compliance Checks" },
                { id: "approvals", label: "Approvals" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "rules" ? (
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
                  onClick={() => setOpenNewRule(true)}
                >
                  Create Rule
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setOpenPolicyTest(true)}
                >
                  Test Suite
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Diff View",
                      msg: "Opened diff view for rule versions with risk and impact notes.",
                    })
                  }
                >
                  Diff View
                </Button>
              </div>
              <Table columns={ruleCols} rows={ruleRows} />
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
                      title: "Import Model",
                      msg: "Imported model metadata with validation requirements and approvals.",
                    })
                  }
                >
                  Import Model
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Validation Run",
                      msg: "Queued full validation: drift, fairness, safety, and policy impact checks.",
                    })
                  }
                >
                  Run Validation
                </Button>
              </div>
              <Table columns={modelCols} rows={modelRows} />
            </>
          ) : null}

          {tab === "checks" ? (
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
                      tone: "warn",
                      title: "Run Checks",
                      msg: "Compliance checks started across domains: policy constraints + audit readiness.",
                    })
                  }
                >
                  Run Checks
                </Button>
              </div>
              <Table columns={checkCols} rows={checks} />
            </>
          ) : null}

          {tab === "approvals" ? (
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
                      tone: "warn",
                      title: "Approval Queue",
                      msg: "Opened approvals queue: pending signatures and risk notes.",
                    })
                  }
                >
                  View Queue
                </Button>
              </div>
              <Table columns={approvalCols} rows={approvals} />
            </>
          ) : null}
        </div>
      </div>

      {/* New Rule */}
      <Modal
        open={openNewRule}
        onClose={() => setOpenNewRule(false)}
        title="Create Policy Rule"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenNewRule(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Rule Created",
                  msg: "Rule created in draft state with test requirements and approval gate.",
                });
                setOpenNewRule(false);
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
            label="Rule Name"
            placeholder="e.g., Permit Approval Gate for High-Risk Projects"
          />
          <Select
            label="Domain"
            value={"Permits"}
            onChange={() => {}}
            options={[
              { value: "Permits", label: "Permits" },
              { value: "Wallet", label: "Wallet" },
              { value: "Utilities", label: "Utilities" },
              { value: "Mobility", label: "Mobility" },
              { value: "Procurement", label: "Procurement" },
              { value: "Grants", label: "Grants" },
            ]}
          />
          <Select
            label="Risk Level"
            value={"medium"}
            onChange={() => {}}
            options={[
              { value: "low", label: "low" },
              { value: "medium", label: "medium" },
              { value: "high", label: "high" },
            ]}
          />
          <Input label="Owner" placeholder="policy_engine" />
        </div>
        <Divider />
        <TextArea
          label="Rule Logic (Readable)"
          rows={10}
          defaultValue={
            "IF permit.category IN (critical_infra, high_density) OR permit.cost_estimate > threshold\nTHEN require approvals: PlanningLead + Legal + Finance\nAND require evidence: zoning_check + environmental_note + community_consultation_summary\nAND log decision to audit ledger with policy version\n"
          }
        />
      </Modal>

      {/* Policy Test */}
      <Modal
        open={openPolicyTest}
        onClose={() => setOpenPolicyTest(false)}
        title="Run Policy Test Suite"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button
              variant="secondary"
              onClick={() => setOpenPolicyTest(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Tests Started",
                  msg: "Policy test suite started: rules, edge cases, regression pack, and export safety checks.",
                });
                setOpenPolicyTest(false);
              }}
            >
              Run Tests
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Target Environment"
            value={"staging"}
            onChange={() => {}}
            options={[
              { value: "dev", label: "dev" },
              { value: "staging", label: "staging" },
              { value: "prod", label: "prod (requires approval)" },
            ]}
          />
          <Select
            label="Scope"
            value={"All Domains"}
            onChange={() => {}}
            options={[
              { value: "All Domains", label: "All Domains" },
              { value: "Permits", label: "Permits" },
              { value: "Wallet", label: "Wallet" },
              { value: "Utilities", label: "Utilities" },
              { value: "Mobility", label: "Mobility" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Test Notes"
          rows={8}
          defaultValue={
            "Suite includes:\n- Approval gates (multi-sig)\n- Residency enforcement\n- Export redactions\n- Eligibility decisions\n- Audit ledger integrity\n- Regression scenarios for prior incidents"
          }
        />
      </Modal>

      {/* Deploy */}
      <Modal
        open={openDeploy}
        onClose={() => setOpenDeploy(false)}
        title="Deploy Rule / Config"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenDeploy(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "warn",
                  title: "Deployment Queued",
                  msg: "Deployment queued: approvals → staged rollout → audit entries → monitoring gates.",
                });
                setOpenDeploy(false);
              }}
            >
              Queue Deployment
            </Button>
          </div>
        }
      >
        <div className="muted">
          Deployments in Smart City AI are always gated: approvals, test proofs,
          staged promotion, and audit logging.
        </div>
        <Divider />
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Environment"
            value={"staging"}
            onChange={() => {}}
            options={[
              { value: "dev", label: "dev" },
              { value: "staging", label: "staging" },
              { value: "prod", label: "prod" },
            ]}
          />
          <Select
            label="Rollout"
            value={"10% → 50% → 100%"}
            onChange={() => {}}
            options={[
              { value: "10% → 50% → 100%", label: "10% → 50% → 100%" },
              { value: "25% → 100%", label: "25% → 100%" },
              {
                value: "100% (emergency only)",
                label: "100% (emergency only)",
              },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Release Notes"
          rows={8}
          placeholder="Describe change, expected impacts, and rollback plan..."
        />
      </Modal>

      {/* Detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Rule Detail — ${detail?.id || ""}`}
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
                  title: "Approval Requested",
                  msg: "Approval gate requested: Legal + Domain Owner + Platform Governance.",
                })
              }
            >
              Request Approval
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
              <Card title="Meta" subtitle="Ownership and risk">
                <div>
                  <span className="muted">Domain</span>
                  <br />
                  <b>{detail.domain}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Owner</span>
                  <br />
                  <b>{detail.owner}</b>
                </div>
                <div>
                  <span className="muted">Risk</span>
                  <br />
                  <Badge
                    tone={
                      detail.risk === "high"
                        ? "bad"
                        : detail.risk === "medium"
                        ? "warn"
                        : "good"
                    }
                  >
                    {detail.risk}
                  </Badge>
                </div>
              </Card>
              <Card title="Versioning" subtitle="Safe change control">
                <div>
                  <span className="muted">Version</span>
                  <br />
                  <b>{detail.version}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Stage</span>
                  <br />
                  <Badge tone={toneStage(detail.stage)}>{detail.stage}</Badge>
                </div>
              </Card>
              <Card title="Audit" subtitle="Defensible records">
                <div className="muted">
                  All decisions reference policy version, inputs, approvals, and
                  signatures.
                </div>
                <Divider />
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Audit Trace",
                      msg: "Opened audit trace for this rule: changes, tests, approvals, deployments.",
                    })
                  }
                >
                  Open Audit Trace
                </Button>
              </Card>
            </div>

            <Card title="Rule Logic" subtitle="Readable + enforceable">
              <TextArea
                rows={14}
                defaultValue={
                  'IF object.type == "permit" AND (object.cost_estimate > 500000 OR object.category == "critical_infra")\nTHEN require approvals: PlanningLead + Legal + Finance\nAND ensure evidence: zoning_check, safety_review, community_consultation\nAND enforce residency: MX-Sovereign for any attached PII\nAND write decision: audit_ledger(policyVersion, decision, approvers, timestamps)\n'
                }
              />
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() => setOpenPolicyTest(true)}
                >
                  Test
                </Button>
                <Button variant="secondary" onClick={() => setOpenDeploy(true)}>
                  Deploy
                </Button>
                <Button
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Export Packet",
                      msg: "Prepared rule packet: logic, diffs, tests, approvals, and signatures.",
                    })
                  }
                >
                  Export Packet
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
