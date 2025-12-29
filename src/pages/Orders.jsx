// src/pages/Orders.jsx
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

function txTone(status) {
  const s = String(status || "").toLowerCase();
  if (s.includes("settled")) return "good";
  if (s.includes("pending")) return "warn";
  if (s.includes("failed") || s.includes("reversed")) return "bad";
  return "neutral";
}

export default function Orders({ data }) {
  const [tab, setTab] = useState("collections");
  const [openPayout, setOpenPayout] = useState(false);
  const [openLink, setOpenLink] = useState(false);

  const collections = data.finance.collectionsToday || [];
  const procurement = data.finance.procurement || [];
  const grants = data.finance.grants || [];

  const walletKpis = useMemo(
    () => [
      {
        label: "Payments Today",
        value: data.kpis?.[4]?.value || "$—",
        delta: data.kpis?.[4]?.delta ?? 0,
      },
      {
        label: "Open Exceptions",
        value: data.kpis?.[5]?.value || "—",
        delta: data.kpis?.[5]?.delta ?? 0,
      },
      { label: "Settlement Lag", value: "82ms bus", delta: -3.1 },
    ],
    [data.kpis]
  );

  const series = useMemo(() => {
    const spark = data.kpis?.[4]?.spark || [
      12, 14, 13, 18, 22, 24, 21, 25, 29, 31,
    ];
    const a = spark.map((v, i) => ({ x: i, value: v }));
    const b = spark.map((v, i) => ({ x: i, value: Math.max(1, v - 6) }));
    return [
      { name: "Authorized", data: a },
      { name: "Settled", data: b },
    ];
  }, [data.kpis]);

  const colsCollections = [
    { key: "id", label: "Tx" },
    { key: "type", label: "Type" },
    {
      key: "amount",
      label: "Amount",
      render: (r) => <b>${Number(r.amount).toFixed(2)}</b>,
    },
    { key: "payer", label: "Payer" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={txTone(r.status)}>{r.status}</Badge>,
    },
    { key: "time", label: "Time" },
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
                title: "Receipt",
                msg: `Generated receipt for ${r.id} (wallet + merchant copy).`,
              })
            }
          >
            Receipt
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Dispute",
                msg: `Opened dispute workflow for ${r.id} with audit evidence.`,
              })
            }
          >
            Dispute
          </Button>
        </div>
      ),
    },
  ];

  const colsProcurement = [
    { key: "id", label: "PO" },
    { key: "vendor", label: "Vendor" },
    {
      key: "amount",
      label: "Amount",
      render: (r) => <b>${Number(r.amount).toLocaleString()}</b>,
    },
    { key: "program", label: "Program" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge tone={r.status === "approval" ? "warn" : "neutral"}>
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
                title: "Approval Route",
                msg: `Drafted approval route for ${r.id}: Finance → Legal → Dept Head.`,
              })
            }
          >
            Route Approval
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Audit Pack",
                msg: `Prepared audit pack for ${r.id}: bids, contract, approvals, invoices.`,
              })
            }
          >
            Audit Pack
          </Button>
        </div>
      ),
    },
  ];

  const colsGrants = [
    { key: "id", label: "Grant" },
    { key: "program", label: "Program" },
    { key: "recipients", label: "Recipients" },
    {
      key: "amount",
      label: "Amount",
      render: (r) => <b>${Number(r.amount).toLocaleString()}</b>,
    },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge
          tone={
            r.status === "disbursing"
              ? "warn"
              : r.status === "review"
              ? "neutral"
              : "good"
          }
        >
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
            onClick={() => setOpenPayout(true)}
          >
            Disburse
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Fraud Controls",
                msg: "Ran fraud/risk checks: duplicate IDs, velocity, geofence, merchant anomalies.",
              })
            }
          >
            Run Checks
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <TopBar
        title="Wallet / Wallet Pro"
        subtitle="Payments, receipts, benefits, grants disbursements, merchant settlement, and risk controls (L13 + L29–L31)"
        primaryLabel="Create Payment Link"
        onPrimary={() => setOpenLink(true)}
        right={<Badge tone="neutral">Ledger + Audit</Badge>}
      />

      <div className="grid grid-3">
        <Card
          title="Wallet Metrics"
          subtitle="Live financial flows and exception posture"
          right={<Sparkline data={data.kpis?.[4]?.spark || []} />}
        >
          <div className="statGrid">
            {walletKpis.map((k) => (
              <Stat
                key={k.label}
                label={k.label}
                value={k.value}
                delta={k.delta}
              />
            ))}
          </div>
          <Divider />
          <div className="muted">
            Smart City AI ensures traceability: every payment and disbursement
            is linked to a program, case, permit, or utility statement with
            audit proof.
          </div>
        </Card>

        <Card
          title="Authorize → Settle"
          subtitle="A realistic settlement pipeline chart"
          right={<Badge tone="neutral">Today</Badge>}
        >
          <LineChart series={series} />
          <Divider />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Reconciliation",
                  msg: "Queued reconciliation: wallet ledger ↔ bank settlement ↔ receipts.",
                })
              }
            >
              Run Reconciliation
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "warn",
                  title: "Exception Queue",
                  msg: "Opened exception queue: pending/failed/velocity anomalies.",
                })
              }
            >
              Open Exception Queue
            </Button>
          </div>
        </Card>

        <Card
          title="Risk & Controls"
          subtitle="Fraud prevention and public money protection"
          right={<Badge tone="warn">Controls</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Fraud checks:</b> duplicate identity, velocity, merchant
              anomalies, geofencing.
            </div>
            <div>
              <b>Controls:</b> approval gates for disbursements, role-based
              access, immutable audit.
            </div>
            <div>
              <b>Compliance:</b> exportable evidence packs for regulators and
              donors.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "warn",
                    title: "Risk Rules",
                    msg: "Opened risk rules editor with versioning and approvals.",
                  })
                }
              >
                Risk Rules
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Attestation",
                    msg: "Generated monthly attestation: disbursements, controls, exceptions.",
                  })
                }
              >
                Generate Attestation
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Finance Console</div>
            <div className="cardSub">
              Collections, procurement approvals, grants/benefits disbursements
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "collections", label: "Collections" },
                { id: "procurement", label: "Procurement" },
                { id: "grants", label: "Grants & Benefits" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>
        <div className="cardBody">
          {tab === "collections" ? (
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
                      title: "Export",
                      msg: "Exported collections report for treasury.",
                    })
                  }
                >
                  Export Report
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Dispute Review",
                      msg: "Opened disputes workflow queue with evidence packs.",
                    })
                  }
                >
                  Review Disputes
                </Button>
              </div>
              <Table columns={colsCollections} rows={collections} />
            </>
          ) : null}

          {tab === "procurement" ? (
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
                      title: "RFP Draft",
                      msg: "Created RFP draft with scoring rubric and vendor requirements.",
                    })
                  }
                >
                  Draft RFP
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Contract Gate",
                      msg: "Opened contract signature gate (Legal + Finance).",
                    })
                  }
                >
                  Signature Gate
                </Button>
              </div>
              <Table columns={colsProcurement} rows={procurement} />
            </>
          ) : null}

          {tab === "grants" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenPayout(true)}>
                  Start Disbursement
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Eligibility Review",
                      msg: "Opened eligibility review with consent checks and residency rules.",
                    })
                  }
                >
                  Eligibility Review
                </Button>
              </div>
              <Table columns={colsGrants} rows={grants} />
            </>
          ) : null}
        </div>
      </div>

      {/* Payment Link */}
      <Modal
        open={openLink}
        onClose={() => setOpenLink(false)}
        title="Create Payment Link (Wallet Pro)"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenLink(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Payment Link Created",
                  msg: "Created link + attached to the relevant case/permit and enabled receipts.",
                });
                setOpenLink(false);
              }}
            >
              Create Link
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Payment Type"
            value={"Permit Fee"}
            onChange={() => {}}
            options={[
              { value: "Permit Fee", label: "Permit Fee" },
              { value: "Utility Bill", label: "Utility Bill" },
              { value: "Parking", label: "Parking" },
              { value: "Citation", label: "Citation" },
              { value: "Tax", label: "Tax" },
            ]}
          />
          <Input label="Amount" placeholder="e.g., 220.00" />
          <Input
            label="Link To (optional)"
            placeholder="Case/Permit/Statement ID"
          />
          <Input
            label="Payer (optional)"
            placeholder="Citizen Wallet / Merchant"
          />
        </div>
        <Divider />
        <Input
          label="Memo"
          placeholder="Description shown on receipt and ledger"
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Links produce receipts, ledger entries, and audit events
          automatically.
        </div>
      </Modal>

      {/* Disbursement */}
      <Modal
        open={openPayout}
        onClose={() => setOpenPayout(false)}
        title="Start Disbursement — Grants / Benefits (Wallet Pro)"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenPayout(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Disbursement Started",
                  msg: "Started workflow: eligibility → risk checks → approval gate → wallet payout → reconciliation → audit pack.",
                });
                setOpenPayout(false);
              }}
            >
              Start Workflow
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input label="Program" placeholder="e.g., Small Biz Relief" />
          <Input label="Total Amount" placeholder="e.g., 61000" />
          <Input label="Recipients" placeholder="e.g., 122" />
          <Select
            label="Approval Gate"
            value={"Finance + Program Owner"}
            onChange={() => {}}
            options={[
              {
                value: "Finance + Program Owner",
                label: "Finance + Program Owner",
              },
              {
                value: "Finance + Legal + Program Owner",
                label: "Finance + Legal + Program Owner",
              },
              {
                value: "Emergency Mode (fast)",
                label: "Emergency Mode (fast)",
              },
            ]}
          />
        </div>
        <Divider />
        <div className="muted">
          Disbursements are fully traceable: recipients, consent, eligibility
          rules, and exceptions are exported as evidence packs.
        </div>
      </Modal>
    </>
  );
}
