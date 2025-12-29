// src/pages/Risk.jsx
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

function toneSeverity(s) {
  const v = String(s || "").toLowerCase();
  if (v.includes("critical") || v.includes("high")) return "bad";
  if (v.includes("medium")) return "warn";
  return "good";
}

function toneControl(s) {
  const v = String(s || "").toLowerCase();
  if (v.includes("failed") || v.includes("missing")) return "bad";
  if (v.includes("partial")) return "warn";
  return "good";
}

export default function Risk({ data }) {
  const [tab, setTab] = useState("audit");
  const [openFoia, setOpenFoia] = useState(false);
  const [openHold, setOpenHold] = useState(false);
  const [openRetention, setOpenRetention] = useState(false);
  const [openIncident, setOpenIncident] = useState(null);

  const audit = data.ops.audit || [];
  const incidents = data.ops.incidents || [];
  const controls = data.ops.securityControls || [];
  const records = data.ops.recordSchedules || [];
  const residency = data.ops.residency || [];

  const series = useMemo(() => {
    const spark = [7, 8, 8, 9, 10, 9, 11, 12, 12, 13].map((v, i) => ({
      x: i,
      value: v,
    }));
    const b = spark.map((d) => ({ ...d, value: Math.max(1, d.value - 4) }));
    const c = spark.map((d) => ({ ...d, value: Math.max(1, d.value - 6) }));
    return [
      { name: "Audit Writes", data: spark },
      { name: "FOIA Exports", data: b },
      { name: "Legal Holds", data: c },
    ];
  }, []);

  const complianceStats = useMemo(() => {
    const open = incidents.filter((i) => i.status !== "closed").length;
    const high = incidents.filter((i) =>
      String(i.severity).toLowerCase().includes("high")
    ).length;
    const foiaReady = 1; // mock
    return [
      {
        label: "Open Incidents",
        value: String(open),
        delta: open > 5 ? +6 : -1,
      },
      {
        label: "High Severity",
        value: String(high),
        delta: high > 2 ? +12 : -4,
      },
      { label: "FOIA Packs Today", value: String(foiaReady), delta: +5.0 },
    ];
  }, [incidents]);

  const auditCols = [
    { key: "id", label: "Audit ID" },
    { key: "action", label: "Action" },
    { key: "actor", label: "Actor" },
    { key: "object", label: "Object" },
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
                title: "Audit Evidence",
                msg: `Opened evidence view for ${r.id}: request, policy decision, signatures, and event chain.`,
              })
            }
          >
            Evidence
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Export Segment",
                msg: `Prepared export segment for ${r.id} using FOIA redaction profile.`,
              })
            }
          >
            Export
          </Button>
        </div>
      ),
    },
  ];

  const incidentCols = [
    { key: "id", label: "Incident" },
    { key: "type", label: "Type" },
    {
      key: "severity",
      label: "Severity",
      render: (r) => (
        <Badge tone={toneSeverity(r.severity)}>{r.severity}</Badge>
      ),
    },
    { key: "owner", label: "Owner" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge tone={r.status === "open" ? "warn" : "neutral"}>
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
            onClick={() => setOpenIncident(r)}
          >
            Open
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Runbook",
                msg: `Opened runbook for ${r.type}: containment → investigation → remediation → attestation.`,
              })
            }
          >
            Runbook
          </Button>
        </div>
      ),
    },
  ];

  const controlCols = [
    { key: "controlId", label: "Control" },
    { key: "domain", label: "Domain" },
    { key: "description", label: "Description" },
    { key: "owner", label: "Owner" },
    { key: "lastCheck", label: "Last Check" },
    {
      key: "state",
      label: "State",
      render: (r) => <Badge tone={toneControl(r.state)}>{r.state}</Badge>,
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
                title: "Attestation",
                msg: `Generated attestation for ${r.controlId}: evidence links + audit chain.`,
              })
            }
          >
            Attest
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Remediation",
                msg: `Opened remediation workflow for ${r.controlId} with owner assignment and SLA.`,
              })
            }
          >
            Remediate
          </Button>
        </div>
      ),
    },
  ];

  const scheduleCols = [
    { key: "scheduleId", label: "Schedule" },
    { key: "domain", label: "Domain" },
    { key: "retention", label: "Retention" },
    { key: "legalBasis", label: "Legal Basis" },
    { key: "disposition", label: "Disposition" },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenRetention(true)}
          >
            Update
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Purge Plan",
                msg: `Generated purge plan for ${r.domain}: dry-run → legal hold check → purge → attestation.`,
              })
            }
          >
            Purge Plan
          </Button>
        </div>
      ),
    },
  ];

  const residencyCols = [
    { key: "policyId", label: "Policy" },
    { key: "dataClass", label: "Data Class" },
    { key: "allowedRegions", label: "Allowed Regions" },
    { key: "transferRules", label: "Transfer Rules" },
    { key: "enforcedBy", label: "Enforced By" },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            window.__toast?.({
              tone: "warn",
              title: "Residency Gate",
              msg: `Opened residency enforcement: gateways + audit proofs for ${r.policyId}.`,
            })
          }
        >
          View Enforcement
        </Button>
      ),
    },
  ];

  return (
    <>
      <TopBar
        title="Compliance & Audit"
        subtitle="Audit ledger, FOIA evidence packs, record schedules, legal holds, data classification, and residency enforcement (L24–L27)"
        primaryLabel="Create FOIA Pack"
        onPrimary={() => setOpenFoia(true)}
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenHold(true)}>
              Legal Hold
            </Button>
            <Badge tone="neutral">Audit</Badge>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Compliance Signals"
          subtitle="Real operational measures"
          right={<Sparkline data={[6, 7, 8, 8, 9, 9, 10, 10, 11, 12]} />}
        >
          <div className="statGrid">
            {complianceStats.map((s) => (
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
            Every domain writes to the audit ledger. Exports are reproducible
            and governed by redaction policies and retention schedules.
          </div>
        </Card>

        <Card
          title="Audit / FOIA / Holds Trend"
          subtitle="Operational cadence"
          right={<Badge tone="neutral">Last 10</Badge>}
        >
          <LineChart series={series} />
          <Divider />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Daily Attestation",
                  msg: "Generated daily compliance attestation: exports, holds, incidents, controls.",
                })
              }
            >
              Daily Attestation
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "warn",
                  title: "Control Drift",
                  msg: "Ran drift scan: config changes, access exceptions, export anomalies.",
                })
              }
            >
              Run Drift Scan
            </Button>
          </div>
        </Card>

        <Card
          title="Defensible Government"
          subtitle="Why this matters in real deployments"
          right={<Badge tone="good">Gov Mode</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>FOIA-ready:</b> evidence packs with structured redactions and
              provenance.
            </div>
            <div>
              <b>Retention:</b> schedules + legal holds prevent accidental
              deletion.
            </div>
            <div>
              <b>Residency:</b> cross-border transfers blocked unless policy
              allows.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() => setOpenRetention(true)}
              >
                Record Schedules
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Export Policy",
                    msg: "Opened export policies: PII/PHI classes, redaction profiles, and approvals.",
                  })
                }
              >
                Export Policies
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Compliance Console</div>
            <div className="cardSub">
              Audit ledger, incidents, controls, retention schedules, residency
              enforcement
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "audit", label: "Audit Ledger" },
                { id: "incidents", label: "Incidents" },
                { id: "controls", label: "Controls" },
                { id: "records", label: "Retention" },
                { id: "residency", label: "Residency" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "audit" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenFoia(true)}>
                  Create FOIA Pack
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Audit Export",
                      msg: "Exported audit ledger segment with hashed integrity checks.",
                    })
                  }
                >
                  Export Segment
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Anomaly Scan",
                      msg: "Ran anomaly scan: unusual access, abnormal export volume, missing approvals.",
                    })
                  }
                >
                  Run Anomaly Scan
                </Button>
              </div>
              <Table columns={auditCols} rows={audit} />
            </>
          ) : null}

          {tab === "incidents" ? (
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
                      title: "New Incident",
                      msg: "Created incident: containment workflow + evidence capture + SLA timers.",
                    })
                  }
                >
                  Create Incident
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Status Board",
                      msg: "Opened incident status board (mock) with assigned owners and timers.",
                    })
                  }
                >
                  Status Board
                </Button>
              </div>
              <Table columns={incidentCols} rows={incidents} />
            </>
          ) : null}

          {tab === "controls" ? (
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
                      title: "Control Test",
                      msg: "Queued control test suite: access policies, DLP rules, residency gates.",
                    })
                  }
                >
                  Run Control Tests
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Quarterly Pack",
                      msg: "Prepared quarterly compliance pack: attestations + controls + export logs.",
                    })
                  }
                >
                  Quarterly Pack
                </Button>
              </div>
              <Table columns={controlCols} rows={controls} />
            </>
          ) : null}

          {tab === "records" ? (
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
                  onClick={() => setOpenRetention(true)}
                >
                  Update Schedules
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Dry-Run Purge",
                      msg: "Ran purge dry-run: legal hold checks + exemptions + report.",
                    })
                  }
                >
                  Dry-Run Purge
                </Button>
              </div>
              <Table columns={scheduleCols} rows={records} />
            </>
          ) : null}

          {tab === "residency" ? (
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
                      title: "Transfer Gate",
                      msg: "Opened cross-border transfer gate controls and audit proofs.",
                    })
                  }
                >
                  Transfer Gate
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Residency Report",
                      msg: "Generated residency compliance report by domain and data class.",
                    })
                  }
                >
                  Residency Report
                </Button>
              </div>
              <Table columns={residencyCols} rows={residency} />
            </>
          ) : null}
        </div>
      </div>

      {/* FOIA */}
      <Modal
        open={openFoia}
        onClose={() => setOpenFoia(false)}
        title="Create FOIA Evidence Pack"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenFoia(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "FOIA Pack Created",
                  msg: "FOIA pack created with redaction profile + provenance + export audit entries.",
                });
                setOpenFoia(false);
              }}
            >
              Create Pack
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input label="Request ID" placeholder="FOIA-2026-0012" />
          <Select
            label="Domain"
            value={"Permits"}
            onChange={() => {}}
            options={[
              { value: "Permits", label: "Permits" },
              { value: "Wallet", label: "Wallet" },
              { value: "InfraNet", label: "InfraNet" },
              { value: "CommunitySphere", label: "CommunitySphere" },
              { value: "PolicyMind", label: "PolicyMind" },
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
              { value: "Strict (PII heavy)", label: "Strict (PII heavy)" },
              { value: "Minimal (internal)", label: "Minimal (internal)" },
            ]}
          />
          <Input label="Time Range" placeholder="2025-10-01 to 2025-12-31" />
        </div>
        <Divider />
        <TextArea
          label="Scope / Notes"
          rows={7}
          placeholder="Describe scope and what records are requested..."
        />
        <div className="muted" style={{ marginTop: 10 }}>
          FOIA packs include: record list + provenance + redaction report +
          audit trail + reproducibility hash.
        </div>
      </Modal>

      {/* Legal Hold */}
      <Modal
        open={openHold}
        onClose={() => setOpenHold(false)}
        title="Create Legal Hold"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenHold(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "warn",
                  title: "Legal Hold Active",
                  msg: "Legal hold activated. Purge pipelines will exempt impacted records automatically.",
                });
                setOpenHold(false);
              }}
            >
              Activate Hold
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input
            label="Hold Name"
            placeholder="Litigation Hold — Procurement Q4"
          />
          <Select
            label="Domain"
            value={"Procurement"}
            onChange={() => {}}
            options={[
              { value: "Procurement", label: "Procurement" },
              { value: "Permits", label: "Permits" },
              { value: "Wallet", label: "Wallet" },
              { value: "Utilities", label: "Utilities" },
            ]}
          />
          <Input
            label="Case / Reference"
            placeholder="Court case or internal ref ID"
          />
          <Input label="Custodian" placeholder="Legal owner / department" />
        </div>
        <Divider />
        <TextArea
          label="Hold Description"
          rows={7}
          placeholder="What records must be preserved and why..."
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Legal holds are enforced by retention pipelines and recorded in the
          audit ledger with signatures.
        </div>
      </Modal>

      {/* Retention */}
      <Modal
        open={openRetention}
        onClose={() => setOpenRetention(false)}
        title="Update Record Schedule"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenRetention(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Schedule Updated",
                  msg: "Record schedule updated and versioned. Approval gate queued for promotion.",
                });
                setOpenRetention(false);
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
          <Select
            label="Domain"
            value={"Permits"}
            onChange={() => {}}
            options={[
              { value: "Permits", label: "Permits" },
              { value: "InfraNet", label: "InfraNet" },
              { value: "Wallet", label: "Wallet" },
              { value: "CommunitySphere", label: "CommunitySphere" },
              { value: "PolicyMind", label: "PolicyMind" },
            ]}
          />
          <Input label="Retention Period" placeholder="e.g., 7 years" />
          <Input
            label="Legal Basis"
            placeholder="Cite policy / statute reference"
          />
          <Select
            label="Disposition"
            value={"Purge after retention"}
            onChange={() => {}}
            options={[
              {
                value: "Purge after retention",
                label: "Purge after retention",
              },
              {
                value: "Archive (cold storage)",
                label: "Archive (cold storage)",
              },
              { value: "Keep indefinitely", label: "Keep indefinitely" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Notes / Exceptions"
          rows={7}
          placeholder="List exceptions, legal hold interactions, and special handling..."
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Schedule changes are versioned, audited, and require approvals before
          production enforcement.
        </div>
      </Modal>

      {/* Incident Detail */}
      <Modal
        open={!!openIncident}
        onClose={() => setOpenIncident(null)}
        title={`Incident Detail — ${openIncident?.id || ""}`}
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenIncident(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Remediation Plan",
                  msg: "Remediation plan drafted: containment → root cause → fix → attestation → audit export.",
                });
              }}
            >
              Draft Remediation Plan
            </Button>
          </div>
        }
      >
        {openIncident ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              className="grid"
              style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}
            >
              <Card title="Incident" subtitle="Identity + severity">
                <div>
                  <span className="muted">Type</span>
                  <br />
                  <b>{openIncident.type}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Severity</span>
                  <br />
                  <Badge tone={toneSeverity(openIncident.severity)}>
                    {openIncident.severity}
                  </Badge>
                </div>
                <div>
                  <span className="muted">Status</span>
                  <br />
                  <Badge
                    tone={openIncident.status === "open" ? "warn" : "neutral"}
                  >
                    {openIncident.status}
                  </Badge>
                </div>
              </Card>
              <Card title="Ownership" subtitle="Responsible team">
                <div>
                  <span className="muted">Owner</span>
                  <br />
                  <b>{openIncident.owner}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Updated</span>
                  <br />
                  <b>{openIncident.updated}</b>
                </div>
              </Card>
              <Card title="Evidence" subtitle="What auditors expect">
                <div className="muted">
                  Evidence includes: event chain, access logs, config diffs,
                  signatures, remediation proof.
                </div>
                <Divider />
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Evidence Pack",
                      msg: "Evidence pack created and linked to audit ledger.",
                    })
                  }
                >
                  Create Evidence Pack
                </Button>
              </Card>
            </div>

            <Card
              title="Incident Notes"
              subtitle="Containment and investigation record"
            >
              <TextArea
                rows={10}
                defaultValue={
                  "Containment:\n- Limited export permissions for affected role.\n- Enabled strict redaction profile.\n\nInvestigation:\n- Reviewed audit logs for export spikes.\n- Verified approvals and signatures.\n\nRemediation:\n- Patch policy rule.\n- Re-run control tests.\n- Generate attestation.\n"
                }
              />
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Containment",
                      msg: "Containment workflow started with access tightening and monitoring escalation.",
                    })
                  }
                >
                  Start Containment
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Control Tests",
                      msg: "Queued control tests: access, DLP, residency, export policies.",
                    })
                  }
                >
                  Run Control Tests
                </Button>
                <Button
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Attestation",
                      msg: "Generated incident closure attestation and export pack.",
                    })
                  }
                >
                  Generate Attestation
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
