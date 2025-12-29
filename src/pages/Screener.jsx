// src/pages/Screener.jsx
import React, { useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import Table from "../components/Table";
import LineChart from "../components/LineChart";
import {
  Badge,
  Button,
  Card,
  CommandPalette,
  Divider,
  Input,
  Modal,
  Select,
  Sparkline,
  Stat,
  Tabs,
} from "../ui";

function stageTone(stage) {
  if (!stage) return "neutral";
  const s = String(stage).toLowerCase();
  if (s.includes("hold") || s.includes("finance")) return "warn";
  if (s.includes("inspection")) return "warn";
  if (s.includes("review")) return "neutral";
  if (s.includes("approved")) return "good";
  if (s.includes("rejected")) return "bad";
  return "neutral";
}

export default function Screener({ data }) {
  const [tab, setTab] = useState("queue");
  const [openNew, setOpenNew] = useState(false);
  const [openBatch, setOpenBatch] = useState(false);
  const [openDetail, setOpenDetail] = useState(null);
  const [filterStage, setFilterStage] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [cmdOpen, setCmdOpen] = useState(false);

  const permits = data.queues.permitApprovals;

  const enriched = useMemo(() => {
    // add realistic fields for display (mocking what would be in permits DB)
    const types = {
      "Business License": {
        dept: "Economic Development",
        risk: "Low",
        fee: 220,
      },
      "Construction Permit": {
        dept: "Building & Safety",
        risk: "Medium",
        fee: 1250,
      },
      "Event Permit": {
        dept: "Public Works / Police",
        risk: "Medium",
        fee: 400,
      },
      "Food Vendor License": { dept: "Health Dept.", risk: "High", fee: 180 },
    };
    return permits.map((p, idx) => {
      const meta = types[p.type] || {
        dept: "Permits Office",
        risk: "Low",
        fee: 150,
      };
      const ageDays = 1 + idx * 2;
      const score =
        meta.risk === "High" ? 81 : meta.risk === "Medium" ? 58 : 23;
      return {
        ...p,
        dept: meta.dept,
        risk: meta.risk,
        fee: meta.fee,
        ageDays,
        score,
        address: idx % 2 ? "Centro • Main Ave 114" : "Sector 4 • Calle 9 #22",
        inspector: idx % 2 ? "inspector_14" : "inspector_03",
        lastAction:
          p.status === "finance_hold"
            ? "Awaiting fee settlement"
            : "Under staff review",
        evidencePack: `EVP-${String(8200 + idx)}`,
      };
    });
  }, [permits]);

  const filtered = useMemo(() => {
    return enriched.filter((p) => {
      if (filterStage !== "all" && p.status !== filterStage) return false;
      if (filterType !== "all" && p.type !== filterType) return false;
      return true;
    });
  }, [enriched, filterStage, filterType]);

  const stageCounts = useMemo(() => {
    const c = {};
    enriched.forEach((p) => (c[p.status] = (c[p.status] || 0) + 1));
    return c;
  }, [enriched]);

  const cols = [
    { key: "id", label: "Permit ID" },
    { key: "type", label: "Type" },
    { key: "applicant", label: "Applicant" },
    {
      key: "status",
      label: "Stage",
      render: (r) => <Badge tone={stageTone(r.status)}>{r.status}</Badge>,
    },
    { key: "dept", label: "Owner Dept." },
    { key: "sla", label: "SLA" },
    {
      key: "risk",
      label: "Risk",
      render: (r) => (
        <Badge
          tone={
            r.risk === "High" ? "bad" : r.risk === "Medium" ? "warn" : "good"
          }
        >
          {r.risk}
        </Badge>
      ),
    },
    { key: "updated", label: "Updated" },
    {
      key: "__actions",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenDetail(r)}
          >
            Open
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Workflow Drafted",
                msg: `Drafted approval workflow for ${r.id} with signatures + audit trail.`,
              })
            }
          >
            Draft Approval
          </Button>
        </div>
      ),
    },
  ];

  const series = useMemo(() => {
    // reuse global KPI sparks to simulate permit throughput
    const spark = data.kpis?.[1]?.spark || [
      8, 9, 10, 9, 11, 12, 12, 13, 12, 14,
    ];
    const a = spark.map((v, i) => ({ x: i, value: v }));
    const b = spark.map((v, i) => ({ x: i, value: Math.max(1, v - 3) }));
    const c = spark.map((v, i) => ({ x: i, value: Math.max(1, v - 6) }));
    return [
      { name: "Submitted", data: a },
      { name: "Approved", data: b },
      { name: "Inspections Completed", data: c },
    ];
  }, [data.kpis]);

  const cmdActions = useMemo(
    () => [
      {
        id: "perm-1",
        title: "Approve selected permits",
        desc: "Batch approve permits after checks + signatures",
        tags: ["Permits", "Batch", "Signatures"],
        onRun: () => setOpenBatch(true),
      },
      {
        id: "perm-2",
        title: "Create inspection route",
        desc: "Generate inspection route plan by location and SLA",
        tags: ["Inspections", "Routing", "SLA"],
        onRun: () =>
          window.__toast?.({
            tone: "good",
            title: "Inspection Route",
            msg: "Generated route plan with ETA, zones, and inspector assignments.",
          }),
      },
      {
        id: "perm-3",
        title: "Resolve finance holds",
        desc: "Link Wallet Pro payments and clear fee holds",
        tags: ["WalletPro", "Finance Hold"],
        onRun: () =>
          window.__toast?.({
            tone: "warn",
            title: "Finance Hold Review",
            msg: "Opened fee settlement queue and prepared payment links.",
          }),
      },
      {
        id: "perm-4",
        title: "Open evidence packs",
        desc: "Open evidence packs for compliance, FOIA, and audit readiness",
        tags: ["Compliance", "Evidence"],
        onRun: () =>
          window.__toast?.({
            tone: "good",
            title: "Evidence Pack Queue",
            msg: "Opened evidence pack queue with redaction policy checks.",
          }),
      },
    ],
    []
  );

  return (
    <>
      <TopBar
        title="Permits & Licensing"
        subtitle="Applications, inspections, fees, approvals, and legally defensible audit trails (L11 + L21 + L24)"
        primaryLabel="New Permit"
        onPrimary={() => setOpenNew(true)}
        right={
          <Button variant="secondary" onClick={() => setCmdOpen(true)}>
            Commands
          </Button>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Permit Operations"
          subtitle="Queue health and throughput signals"
          right={<Badge tone="neutral">Live</Badge>}
        >
          <div className="statGrid">
            <Stat label="In Review" value={stageCounts.review || 0} />
            <Stat label="Inspections" value={stageCounts.inspection || 0} />
            <Stat label="Finance Holds" value={stageCounts.finance_hold || 0} />
          </div>
          <Divider />
          <div className="muted">
            These metrics are derived from permit workflow events. Batch
            operations apply signatures, publish gates, and audit ledger writes.
          </div>
        </Card>

        <Card
          title="Throughput Trend"
          subtitle="Submitted vs approved vs inspections completed"
          right={<Sparkline data={data.kpis?.[1]?.spark || []} />}
        >
          <LineChart series={series} />
          <Divider />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Bottleneck Analysis",
                  msg: "Detected bottleneck: finance holds + inspection scheduling. Suggested SLA ladder adjustments.",
                })
              }
            >
              Run Bottleneck Analysis
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Publish Dashboard",
                  msg: "Published permit dashboard to executive view with restricted access policy.",
                })
              }
            >
              Publish to Exec Dashboard
            </Button>
          </div>
        </Card>

        <Card
          title="Policy & Compliance Guardrails"
          subtitle="Data classification, retention, audit readiness"
          right={<Badge tone="good">Gov Mode</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>PII handling:</b> Applicant identity fields are
              access-controlled and logged.
            </div>
            <div>
              <b>Record schedule:</b> Permit records retained per schedule with
              legal hold support.
            </div>
            <div>
              <b>Evidence packs:</b> Every approval can produce a defensible
              evidence pack (forms, fees, inspections, signatures, decisions).
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Retention Attestation",
                    msg: "Generated retention attestation report for permits domain.",
                  })
                }
              >
                Generate Retention Attestation
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "warn",
                    title: "FOIA Readiness",
                    msg: "Prepared FOIA export pack template with redaction policies.",
                  })
                }
              >
                Prepare FOIA Pack
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        <Card
          title="Queue & Filters"
          subtitle="Filter by stage and permit type for faster review"
          right={<Badge tone="neutral">Ops</Badge>}
        >
          <div
            className="grid"
            style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
          >
            <Select
              label="Stage"
              value={filterStage}
              onChange={setFilterStage}
              options={[
                { value: "all", label: "All Stages" },
                { value: "review", label: "review" },
                { value: "inspection", label: "inspection" },
                { value: "finance_hold", label: "finance_hold" },
              ]}
            />
            <Select
              label="Type"
              value={filterType}
              onChange={setFilterType}
              options={[
                { value: "all", label: "All Types" },
                { value: "Business License", label: "Business License" },
                { value: "Construction Permit", label: "Construction Permit" },
                { value: "Event Permit", label: "Event Permit" },
              ]}
            />
          </div>

          <Divider />

          <Tabs
            tabs={[
              { id: "queue", label: "Review Queue" },
              { id: "inspections", label: "Inspection Scheduler" },
              { id: "fees", label: "Fees & Holds" },
              { id: "rules", label: "Rules & Routing" },
            ]}
            active={tab}
            onChange={setTab}
          />

          <Divider />

          {tab === "queue" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Queue review</b> groups applications by SLA risk,
                completeness, and policy checks.
              </div>
              <div className="muted">
                Actions create workflows that enforce approvals, signatures, and
                audit entries.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button variant="secondary" onClick={() => setOpenBatch(true)}>
                  Batch Approve
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Auto-Assign Reviewers",
                      msg: "Assigned reviewers based on load + expertise + conflict-of-interest rules.",
                    })
                  }
                >
                  Auto-Assign Reviewers
                </Button>
              </div>
            </div>
          ) : null}

          {tab === "inspections" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Inspection scheduling</b> allocates inspectors, routes, and
                ETA based on location and SLA.
              </div>
              <div className="muted">
                In production, this can integrate with mobility routing +
                calendar availability.
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Inspection Plan",
                    msg: "Generated plan: 2 routes, 7 stops, optimized by zone and SLA.",
                  })
                }
              >
                Generate Inspection Plan
              </Button>
            </div>
          ) : null}

          {tab === "fees" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Fees & holds</b> manage payment links and reconciliation with
                Wallet Pro.
              </div>
              <div className="muted">
                Finance holds can be cleared automatically when settlement
                events arrive.
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "warn",
                    title: "Fee Reconciliation",
                    msg: "Reconciliation job queued. Will attach receipts to evidence packs.",
                  })
                }
              >
                Run Reconciliation
              </Button>
            </div>
          ) : null}

          {tab === "rules" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Routing rules</b> determine ownership by type, location,
                risk, and required approvals.
              </div>
              <div className="muted">
                Rules are versioned and promoted with governance approvals.
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Rules Editor",
                    msg: "Opened rules editor with versioning + approvals.",
                  })
                }
              >
                Open Rules Editor
              </Button>
            </div>
          ) : null}
        </Card>

        <Card
          title="Permit Applications"
          subtitle="A realistic review table with actions"
          right={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setOpenBatch(true)}
            >
              Batch
            </Button>
          }
        >
          <Table columns={cols} rows={filtered} />
          <Divider />
          <div className="muted">
            Clicking “Open” shows a full permit detail view with evidence pack,
            audit notes, fees, inspection plan, and decision memo.
          </div>
        </Card>
      </div>

      {/* New Permit */}
      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="Create New Permit Application"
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
                  title: "Application Created",
                  msg: "Permit application created. Workflow started: validation → fee link → review → inspection → decision → audit.",
                });
                setOpenNew(false);
              }}
            >
              Create Application
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Permit Type"
            value={"Business License"}
            onChange={() => {}}
            options={[
              { value: "Business License", label: "Business License" },
              { value: "Construction Permit", label: "Construction Permit" },
              { value: "Event Permit", label: "Event Permit" },
            ]}
          />
          <Input label="Applicant" placeholder="Organization or citizen name" />
          <Input label="Site Address" placeholder="Street / zone / parcel" />
          <Input label="Contact" placeholder="Email or phone" />
        </div>
        <Divider />
        <Input
          label="Description"
          placeholder="Scope, timeline, and relevant details…"
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Smart City AI automatically builds an evidence pack and audit trail
          while enforcing policy-based access for sensitive fields.
        </div>
      </Modal>

      {/* Batch Approve */}
      <Modal
        open={openBatch}
        onClose={() => setOpenBatch(false)}
        title="Batch Operation — Approvals & Signatures"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenBatch(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Batch Workflow Started",
                  msg: "Batch approval workflow started with signature gate + audit ledger writes.",
                });
                setOpenBatch(false);
              }}
            >
              Start Batch Workflow
            </Button>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div>
            <b>What this does:</b>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li>Validates completeness + policy checks</li>
            <li>Ensures fees settled (Wallet Pro)</li>
            <li>Requests digital signatures (role-based)</li>
            <li>Publishes decisions with audit ledger evidence</li>
          </ul>
          <Divider />
          <div className="muted">
            This is how Smart City AI stays legally defensible: decisions are
            reproducible, explainable, and auditable end-to-end.
          </div>
        </div>
      </Modal>

      {/* Detail View */}
      <Modal
        open={!!openDetail}
        onClose={() => setOpenDetail(null)}
        title={`Permit Detail — ${openDetail?.id || ""}`}
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenDetail(null)}>
              Close
            </Button>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "warn",
                    title: "Request Inspection",
                    msg: "Inspection request submitted. Scheduler will assign inspector + route.",
                  })
                }
              >
                Request Inspection
              </Button>
              <Button
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Decision Drafted",
                    msg: "Decision memo drafted with evidence pack references and policy constraints.",
                  })
                }
              >
                Draft Decision Memo
              </Button>
            </div>
          </div>
        }
      >
        {openDetail ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              className="grid"
              style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}
            >
              <Card title="Application" subtitle="Core details">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <div>
                    <span className="muted">Type</span>
                    <br />
                    <b>{openDetail.type}</b>
                  </div>
                  <div>
                    <span className="muted">Applicant</span>
                    <br />
                    <b>{openDetail.applicant}</b>
                  </div>
                  <div>
                    <span className="muted">Address</span>
                    <br />
                    <b>{openDetail.address}</b>
                  </div>
                </div>
              </Card>
              <Card title="Processing" subtitle="SLA + routing">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <div>
                    <span className="muted">Stage</span>
                    <br />
                    <Badge tone={stageTone(openDetail.status)}>
                      {openDetail.status}
                    </Badge>
                  </div>
                  <div>
                    <span className="muted">Owner Dept.</span>
                    <br />
                    <b>{openDetail.dept}</b>
                  </div>
                  <div>
                    <span className="muted">SLA</span>
                    <br />
                    <b>{openDetail.sla}</b>
                  </div>
                </div>
              </Card>
              <Card
                title="Evidence + Audit"
                subtitle="Defensible decision pack"
              >
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <div>
                    <span className="muted">Evidence Pack</span>
                    <br />
                    <b>{openDetail.evidencePack}</b>
                  </div>
                  <div>
                    <span className="muted">Risk</span>
                    <br />
                    <Badge
                      tone={
                        openDetail.risk === "High"
                          ? "bad"
                          : openDetail.risk === "Medium"
                          ? "warn"
                          : "good"
                      }
                    >
                      {openDetail.risk}
                    </Badge>
                  </div>
                  <div>
                    <span className="muted">Score</span>
                    <br />
                    <b>{openDetail.score}</b>
                  </div>
                </div>
              </Card>
            </div>

            <Card
              title="Decision Readiness Checklist"
              subtitle="A realistic checklist for approvals"
              right={<Badge tone="neutral">Workflow Template</Badge>}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[
                  ["Completeness", "Forms and required fields validated"],
                  [
                    "Fee Settlement",
                    "Wallet Pro payment link created / reconciled",
                  ],
                  [
                    "Inspection",
                    "Inspection required? route planned and assigned",
                  ],
                  [
                    "Policy Checks",
                    "Zoning, safety, health, and conflict checks applied",
                  ],
                  ["Signatures", "Approver chain ready and authorized"],
                  ["Audit Trail", "All actions logged and exportable"],
                ].map((x) => (
                  <div
                    key={x[0]}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div>
                      <b>{x[0]}</b>
                      <div className="muted">{x[1]}</div>
                    </div>
                    <Badge tone="ளம்">
                      {/* keep neutral */}
                      READY
                    </Badge>
                  </div>
                ))}
              </div>
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Fee Link",
                      msg: "Generated fee payment link and attached to application.",
                    })
                  }
                >
                  Generate Fee Link
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Evidence Pack",
                      msg: "Evidence pack updated with forms, receipts, and inspection notes.",
                    })
                  }
                >
                  Update Evidence Pack
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Signature Gate",
                      msg: "Signature gate queued: Dept Head + Legal.",
                    })
                  }
                >
                  Request Signatures
                </Button>
              </div>
            </Card>

            <Card title="Audit Snippet" subtitle="Last three ledger writes">
              <Table
                columns={[
                  { key: "id", label: "Audit ID" },
                  { key: "action", label: "Action" },
                  { key: "actor", label: "Actor" },
                  { key: "object", label: "Object" },
                  { key: "time", label: "Time" },
                ]}
                rows={data.ops.audit}
                compact
              />
            </Card>
          </div>
        ) : null}
      </Modal>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        actions={cmdActions}
      />
    </>
  );
}
