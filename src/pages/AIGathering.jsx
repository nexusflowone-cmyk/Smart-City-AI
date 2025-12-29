// src/pages/AIGathering.jsx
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

function toneStage(s) {
  const v = String(s || "").toLowerCase();
  if (v.includes("draft")) return "neutral";
  if (v.includes("review")) return "warn";
  if (v.includes("approved")) return "good";
  if (v.includes("rejected")) return "bad";
  if (v.includes("published")) return "good";
  return "neutral";
}

export default function AIGathering({ data }) {
  const [tab, setTab] = useState("drafts");
  const [openNew, setOpenNew] = useState(false);
  const [openImpact, setOpenImpact] = useState(false);
  const [openConsult, setOpenConsult] = useState(false);
  const [detail, setDetail] = useState(null);

  const policy = data.policy || {};
  const drafts = policy.drafts || [];
  const evidence = policy.evidencePacks || [];
  const consultations = policy.consultations || [];
  const compliance = policy.complianceChecks || [];

  const series = useMemo(() => {
    const drafted = [5, 6, 7, 7, 8, 9, 10, 10, 11, 12].map((v, i) => ({
      x: i,
      value: v,
    }));
    const reviewed = drafted.map((d) => ({
      ...d,
      value: Math.max(1, d.value - 2),
    }));
    const published = drafted.map((d) => ({
      ...d,
      value: Math.max(1, d.value - 5),
    }));
    return [
      { name: "Drafted", data: drafted },
      { name: "In Review", data: reviewed },
      { name: "Published", data: published },
    ];
  }, []);

  const stats = useMemo(() => {
    return [
      { label: "Drafts Open", value: String(drafts.length || 6), delta: +9.1 },
      {
        label: "Evidence Packs",
        value: String(evidence.length || 14),
        delta: +3.2,
      },
      {
        label: "Consultations Live",
        value: String(
          consultations.filter((c) => c.status === "open").length || 2
        ),
        delta: +1.1,
      },
    ];
  }, [drafts.length, evidence.length, consultations]);

  const draftRows = useMemo(() => {
    return drafts.map((d, idx) => ({
      ...d,
      owner: d.owner || (idx % 2 ? "policy_team" : "legal_team"),
      stage:
        d.stage ||
        (idx % 3 === 0 ? "draft" : idx % 3 === 1 ? "review" : "approved"),
      updated: d.updated || (idx % 2 ? "Today 15:02" : "Today 12:50"),
      domain: d.domain || (idx % 2 ? "Mobility" : "Utilities"),
      impact:
        d.impact || (idx % 3 === 0 ? "Medium" : idx % 3 === 1 ? "High" : "Low"),
      evidencePack: d.evidencePack || `PM-EVP-${9000 + idx}`,
      compliance: d.compliance || (idx % 2 ? "pending" : "pass"),
      publishState:
        d.publishState || (d.stage === "approved" ? "ready" : "blocked"),
    }));
  }, [drafts]);

  const draftCols = [
    { key: "id", label: "Policy" },
    { key: "title", label: "Title" },
    { key: "domain", label: "Domain" },
    { key: "owner", label: "Owner" },
    { key: "updated", label: "Updated" },
    {
      key: "impact",
      label: "Impact",
      render: (r) => (
        <Badge
          tone={
            r.impact === "High"
              ? "warn"
              : r.impact === "Medium"
              ? "neutral"
              : "good"
          }
        >
          {r.impact}
        </Badge>
      ),
    },
    {
      key: "stage",
      label: "Stage",
      render: (r) => <Badge tone={toneStage(r.stage)}>{r.stage}</Badge>,
    },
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
            onClick={() => setOpenImpact(true)}
          >
            Impact
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenConsult(true)}
          >
            Consultation
          </Button>
        </div>
      ),
    },
  ];

  const evidenceCols = [
    { key: "id", label: "Pack" },
    { key: "policyId", label: "Policy" },
    { key: "sources", label: "Sources" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge tone={r.status === "complete" ? "good" : "warn"}>
          {r.status}
        </Badge>
      ),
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
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Export",
                msg: `Exported evidence pack ${r.id} with citations and redactions.`,
              })
            }
          >
            Export
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Redaction Check",
                msg: "Ran redaction check for PII/PHI and legal risk flags.",
              })
            }
          >
            Redaction
          </Button>
        </div>
      ),
    },
  ];

  const consultCols = [
    { key: "id", label: "Consult" },
    { key: "policyId", label: "Policy" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge tone={r.status === "open" ? "good" : "neutral"}>
          {r.status}
        </Badge>
      ),
    },
    { key: "responses", label: "Responses" },
    { key: "closeDate", label: "Close Date" },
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
                title: "Publish Update",
                msg: "Drafted public update with approvals and audit logging.",
              })
            }
          >
            Update
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Close Workflow",
                msg: "Queued close workflow: summary → decision memo → publish → archive.",
              })
            }
          >
            Close
          </Button>
        </div>
      ),
    },
  ];

  const compCols = [
    { key: "id", label: "Check" },
    { key: "policyId", label: "Policy" },
    { key: "rule", label: "Rule" },
    {
      key: "result",
      label: "Result",
      render: (r) => (
        <Badge
          tone={
            r.result === "pass" ? "good" : r.result === "warn" ? "warn" : "bad"
          }
        >
          {r.result}
        </Badge>
      ),
    },
    { key: "updated", label: "Updated" },
  ];

  return (
    <>
      <TopBar
        title="PolicyMind — Policy Drafting & Evidence"
        subtitle="Draft policy, run impact analysis, publish consultations, and generate defensible evidence packs (L16)"
        primaryLabel="New Policy Draft"
        onPrimary={() => setOpenNew(true)}
        right={<Badge tone="neutral">Legislation + Compliance</Badge>}
      />

      <div className="grid grid-3">
        <Card
          title="Policy Activity"
          subtitle="Draft → review → publish pipeline"
          right={<Sparkline data={[4, 5, 5, 6, 7, 8, 8, 9, 10, 10]} />}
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
            PolicyMind is built for legally defensible work: evidence packs,
            consultation records, approvals, and audit logs are first-class.
          </div>
        </Card>

        <Card
          title="Draft Pipeline Trend"
          subtitle="Volume and maturity over time"
          right={<Badge tone="neutral">Last 10</Badge>}
        >
          <LineChart series={series} />
          <Divider />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button variant="secondary" onClick={() => setOpenImpact(true)}>
              Run Impact Analysis
            </Button>
            <Button variant="secondary" onClick={() => setOpenConsult(true)}>
              Start Consultation
            </Button>
          </div>
        </Card>

        <Card
          title="Governance & Control"
          subtitle="Approvals, signatures, and audit readiness"
          right={<Badge tone="good">Gov Mode</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Approvals:</b> require Legal + Policy Owner + optional Finance
              for cost impacts.
            </div>
            <div>
              <b>Consultation:</b> public inputs are preserved with provenance
              and summarized for decision memos.
            </div>
            <div>
              <b>Compliance:</b> checks run against rulebooks and statutory
              constraints (configurable).
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "warn",
                    title: "Signature Gate",
                    msg: "Queued signature gate template for policy publication.",
                  })
                }
              >
                Signature Gate
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Evidence Export",
                    msg: "Prepared export template with citations and redactions.",
                  })
                }
              >
                Evidence Export
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Policy Console</div>
            <div className="cardSub">
              Drafts, evidence packs, consultations, and compliance checks
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "drafts", label: "Drafts" },
                { id: "evidence", label: "Evidence Packs" },
                { id: "consult", label: "Consultations" },
                { id: "checks", label: "Compliance Checks" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "drafts" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenNew(true)}>
                  New Draft
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Auto Outline",
                      msg: "Generated policy outline: purpose, scope, definitions, enforcement, exceptions.",
                    })
                  }
                >
                  Auto Outline
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Approval Queue",
                      msg: "Opened approval queue: pending legal review and sign-off.",
                    })
                  }
                >
                  Approval Queue
                </Button>
              </div>
              <Table columns={draftCols} rows={draftRows} />
            </>
          ) : null}

          {tab === "evidence" ? (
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
                      title: "Evidence Builder",
                      msg: "Opened evidence builder: sources, citations, summaries, redactions.",
                    })
                  }
                >
                  Open Builder
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Source Validation",
                      msg: "Validated sources: duplicates, outdated references, missing citations.",
                    })
                  }
                >
                  Validate Sources
                </Button>
              </div>
              <Table columns={evidenceCols} rows={evidence} />
            </>
          ) : null}

          {tab === "consult" ? (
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
                  onClick={() => setOpenConsult(true)}
                >
                  Start Consultation
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Public Portal",
                      msg: "Published consultation portal page (sanitized) with access policy.",
                    })
                  }
                >
                  Publish Portal
                </Button>
              </div>
              <Table columns={consultCols} rows={consultations} />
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
                <Button variant="secondary" onClick={() => setOpenImpact(true)}>
                  Run Checks
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Rulebook",
                      msg: "Opened rulebook: statutory constraints, policy guardrails, compliance templates.",
                    })
                  }
                >
                  Rulebook
                </Button>
              </div>
              <Table columns={compCols} rows={compliance} />
            </>
          ) : null}
        </div>
      </div>

      {/* New Draft */}
      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="Create New Policy Draft"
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
                  title: "Draft Created",
                  msg: "Draft created with evidence pack stub and governance workflow.",
                });
                setOpenNew(false);
              }}
            >
              Create Draft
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
            placeholder="e.g., Mobility Micro-Zone Safety Ordinance"
          />
          <Select
            label="Domain"
            value={"Mobility"}
            onChange={() => {}}
            options={[
              { value: "Mobility", label: "Mobility" },
              { value: "Utilities", label: "Utilities" },
              { value: "Permits", label: "Permits" },
              { value: "Finance", label: "Finance" },
              { value: "Community", label: "Community" },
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
          <Input label="Owner" placeholder="policy_team" />
        </div>
        <Divider />
        <TextArea
          label="Purpose / Scope"
          rows={8}
          placeholder="Define purpose, scope, definitions, enforcement, exceptions..."
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Smart City AI ties policy drafts to evidence packs, consultation
          records, and publish gates for legally defensible decision-making.
        </div>
      </Modal>

      {/* Impact */}
      <Modal
        open={openImpact}
        onClose={() => setOpenImpact(false)}
        title="Run Impact Analysis"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenImpact(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Impact Analysis Started",
                  msg: "Impact analysis started: cost, equity, compliance, operations, and KPI effects.",
                });
                setOpenImpact(false);
              }}
            >
              Start Analysis
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Baseline Snapshot"
            value={"Latest Lock"}
            onChange={() => {}}
            options={[
              { value: "Latest Lock", label: "Latest Lock" },
              { value: "Last Week Lock", label: "Last Week Lock" },
              { value: "Last Month Lock", label: "Last Month Lock" },
            ]}
          />
          <Select
            label="Model Source"
            value={"OmniWorld AI Twin"}
            onChange={() => {}}
            options={[
              { value: "OmniWorld AI Twin", label: "OmniWorld AI Twin" },
              { value: "CitiPlan AI", label: "CitiPlan AI" },
              { value: "Finance Engine", label: "Finance Engine" },
            ]}
          />
          <Select
            label="Scope"
            value={"City-wide"}
            onChange={() => {}}
            options={[
              { value: "City-wide", label: "City-wide" },
              { value: "District", label: "District" },
              { value: "Sector", label: "Sector" },
            ]}
          />
          <Select
            label="Outputs"
            value={"Ops + Financial + Legal"}
            onChange={() => {}}
            options={[
              {
                value: "Ops + Financial + Legal",
                label: "Ops + Financial + Legal",
              },
              { value: "Ops Only", label: "Ops Only" },
              { value: "Financial Only", label: "Financial Only" },
              { value: "Legal Only", label: "Legal Only" },
            ]}
          />
        </div>
        <Divider />
        <div className="muted">
          Output includes: KPI delta tables, cost projections, compliance risk
          flags, implementation plan, and publishable executive summary.
        </div>
      </Modal>

      {/* Consultation */}
      <Modal
        open={openConsult}
        onClose={() => setOpenConsult(false)}
        title="Start Public Consultation"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenConsult(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Consultation Started",
                  msg: "Consultation started with public portal page, surveys, and audit logging.",
                });
                setOpenConsult(false);
              }}
            >
              Start Consultation
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input
            label="Consultation Title"
            placeholder="Public Consultation — Mobility Safety Ordinance"
          />
          <Input label="Close Date" placeholder="YYYY-MM-DD" />
          <Select
            label="Visibility"
            value={"public"}
            onChange={() => {}}
            options={[
              { value: "public", label: "public" },
              { value: "registered", label: "registered" },
              { value: "staff", label: "staff" },
            ]}
          />
          <Select
            label="Redaction Profile"
            value={"Standard Gov Redaction"}
            onChange={() => {}}
            options={[
              {
                value: "Standard Gov Redaction",
                label: "Standard Gov Redaction",
              },
              { value: "Strict", label: "Strict" },
              { value: "Internal Only", label: "Internal Only" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Public Summary"
          rows={8}
          placeholder="Explain the policy proposal in plain language..."
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Public inputs are preserved with provenance and summarized into
          evidence packs and decision memos.
        </div>
      </Modal>

      {/* Draft Detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Policy Draft — ${detail?.id || ""}`}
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
                  title: "Approval Gate",
                  msg: "Queued approvals: Policy Owner + Legal (+ Finance if cost threshold exceeded).",
                })
              }
            >
              Request Approvals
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
              <Card title="Draft" subtitle="Metadata">
                <div>
                  <span className="muted">Title</span>
                  <br />
                  <b>{detail.title}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Domain</span>
                  <br />
                  <b>{detail.domain}</b>
                </div>
                <div>
                  <span className="muted">Stage</span>
                  <br />
                  <Badge tone={toneStage(detail.stage)}>{detail.stage}</Badge>
                </div>
              </Card>
              <Card title="Evidence" subtitle="Defensibility">
                <div>
                  <span className="muted">Evidence Pack</span>
                  <br />
                  <b>{detail.evidencePack}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Compliance</span>
                  <br />
                  <Badge tone={detail.compliance === "pass" ? "good" : "warn"}>
                    {detail.compliance}
                  </Badge>
                </div>
                <div className="muted">
                  Includes citations, summaries, and redaction checks.
                </div>
              </Card>
              <Card title="Publish" subtitle="Readiness">
                <div>
                  <span className="muted">Publish State</span>
                  <br />
                  <Badge
                    tone={detail.publishState === "ready" ? "good" : "warn"}
                  >
                    {detail.publishState}
                  </Badge>
                </div>
                <Divider />
                <div className="muted">
                  Publication requires approvals and may create public
                  consultation artifacts.
                </div>
              </Card>
            </div>

            <Card title="Draft Text" subtitle="Policy content (editable)">
              <TextArea
                rows={14}
                defaultValue={
                  "Section 1 — Purpose\nDefine the purpose of the ordinance.\n\nSection 2 — Scope\nDefine where/when it applies.\n\nSection 3 — Definitions\nDefine key terms.\n\nSection 4 — Requirements\nDefine enforceable requirements.\n\nSection 5 — Exceptions\nDefine exceptions and edge cases.\n\nSection 6 — Enforcement\nDefine enforcement path and penalties.\n\nSection 7 — Effective Date\nDefine rollout and transition."
                }
              />
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button variant="secondary" onClick={() => setOpenImpact(true)}>
                  Run Impact
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setOpenConsult(true)}
                >
                  Open Consultation
                </Button>
                <Button
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Decision Memo",
                      msg: "Drafted decision memo referencing evidence pack and consultation outcomes.",
                    })
                  }
                >
                  Draft Decision Memo
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
