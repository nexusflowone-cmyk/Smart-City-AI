// src/pages/Portfolio.jsx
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

function woTone(status) {
  if (!status) return "neutral";
  const s = String(status).toLowerCase();
  if (s.includes("queued")) return "neutral";
  if (s.includes("dispatched")) return "warn";
  if (s.includes("in_progress")) return "warn";
  if (s.includes("completed")) return "good";
  if (s.includes("blocked")) return "bad";
  return "neutral";
}

export default function Portfolio({ data }) {
  const [tab, setTab] = useState("queue");
  const [openNew, setOpenNew] = useState(false);
  const [detail, setDetail] = useState(null);

  const workOrders = useMemo(() => {
    // enrich with realistic operational fields
    return (data.queues.workOrders || []).map((w, idx) => ({
      ...w,
      priority: idx === 0 ? "P1" : idx === 1 ? "P2" : "P3",
      created: idx === 0 ? "15:31" : idx === 1 ? "14:44" : "13:58",
      permitLink: idx === 1 ? "PRM-9051" : null,
      incidentLink: idx === 0 ? "INC-433" : idx === 1 ? "INC-441" : null,
      estCost: idx === 0 ? 4200 : idx === 1 ? 900 : 250,
      parts:
        idx === 0
          ? ["Valve kit", "Sealant", "Pressure sensor"]
          : idx === 1
          ? ["Controller fuse", "Relay"]
          : ["LED fixture"],
      safety:
        idx === 0
          ? "Confined space possible. PPE required."
          : "Standard field protocol.",
      notes:
        "Work order generated from event stream + triage rules. Audit enabled.",
    }));
  }, [data.queues.workOrders]);

  const series = useMemo(() => {
    const a = (
      data.kpis?.[2]?.spark || [12, 12, 13, 14, 16, 18, 20, 20, 22, 24]
    ).map((v, i) => ({ x: i, value: v }));
    const b = a.map((d) => ({ ...d, value: Math.max(1, d.value - 4) }));
    return [
      { name: "Created", data: a },
      { name: "Completed", data: b },
    ];
  }, [data.kpis]);

  const cols = [
    { key: "id", label: "WO ID" },
    { key: "asset", label: "Asset / System" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={woTone(r.status)}>{r.status}</Badge>,
    },
    { key: "crew", label: "Crew" },
    { key: "eta", label: "ETA" },
    { key: "area", label: "Area" },
    { key: "priority", label: "Priority" },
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
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Dispatch Updated",
                msg: `Dispatch updated for ${r.id}: crew notified and route attached.`,
              })
            }
          >
            Update Dispatch
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <TopBar
        title="InfraNet Work Orders"
        subtitle="Assets, crews, dispatch, inventory, and field operations — linked to incidents, mobility events, and utilities telemetry (L12)"
        primaryLabel="New Work Order"
        onPrimary={() => setOpenNew(true)}
        right={<Badge tone="neutral">Field Ops</Badge>}
      />

      <div className="grid grid-3">
        <Card
          title="Operations Snapshot"
          subtitle="Work order velocity and current load"
          right={<Sparkline data={data.kpis?.[2]?.spark || []} />}
        >
          <div className="statGrid">
            <Stat label="Active WOs" value={data.kpis?.[2]?.value || "—"} />
            <Stat label="Outages" value={data.kpis?.[3]?.value || "—"} />
            <Stat
              label="Open Incidents"
              value={data.liveStatus?.incidentsOpen || 0}
            />
          </div>
          <Divider />
          <div className="muted">
            Smart City AI ties work orders to originating events (utility
            anomalies, traffic outages, citizen cases) and maintains a complete
            audit trail.
          </div>
        </Card>

        <Card
          title="Created vs Completed"
          subtitle="Operational throughput trend"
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
                  title: "Crew Optimization",
                  msg: "Generated shift plan: rebalance Crew 12 and Crew 9; reduce travel time ~14%.",
                })
              }
            >
              Optimize Crews
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "warn",
                  title: "Inventory Check",
                  msg: "Flagged low stock: controller relays. Suggested procurement PO draft.",
                })
              }
            >
              Inventory Check
            </Button>
          </div>
        </Card>

        <Card
          title="Field Protocol"
          subtitle="Safety, accountability, and defensible records"
          right={<Badge tone="good">Audit Ready</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Evidence:</b> photos, parts used, time on site, crew sign-off.
            </div>
            <div>
              <b>Compliance:</b> safety notes and incident linkage are recorded.
            </div>
            <div>
              <b>Costing:</b> labor + parts + vendor services mapped to budget.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Runbook",
                    msg: "Opened incident response runbook for field teams.",
                  })
                }
              >
                Open Runbook
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Audit Export",
                    msg: "Prepared work order audit export with receipts and signatures.",
                  })
                }
              >
                Prepare Audit Export
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        <Card
          title="Ops Console"
          subtitle="Dispatch, escalation, and cross-domain links"
          right={<Badge tone="neutral">Console</Badge>}
        >
          <Tabs
            tabs={[
              { id: "queue", label: "Queue" },
              { id: "dispatch", label: "Dispatch" },
              { id: "inventory", label: "Inventory" },
              { id: "vendors", label: "Vendors" },
            ]}
            active={tab}
            onChange={setTab}
          />
          <Divider />
          {tab === "queue" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Queue triage</b> prioritizes by P-level, outage impact, and
                SLA timers.
              </div>
              <div className="muted">
                Work orders can be auto-created from incidents or citizen cases.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Auto Triage",
                      msg: "Auto-triage applied: P1/P2 moved to top; escalation timers set.",
                    })
                  }
                >
                  Auto Triage
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Escalation Draft",
                      msg: "Drafted escalation for aging P2 tasks.",
                    })
                  }
                >
                  Draft Escalation
                </Button>
              </div>
            </div>
          ) : null}

          {tab === "dispatch" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Dispatch engine</b> assigns crews based on zone, skills, and
                availability.
              </div>
              <div className="muted">
                Routing can be linked to mobility layer for traffic-aware ETA.
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Dispatch Map",
                    msg: "Opened dispatch map view with crew positions (mock).",
                  })
                }
              >
                Open Dispatch Map
              </Button>
            </div>
          ) : null}

          {tab === "inventory" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Inventory controls</b> track parts usage and reorder
                thresholds.
              </div>
              <div className="muted">
                Low-stock can auto-create procurement drafts (Layer 28).
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "warn",
                    title: "Reorder Draft",
                    msg: "Created PO draft for low-stock parts and queued approvals.",
                  })
                }
              >
                Create Reorder Draft
              </Button>
            </div>
          ) : null}

          {tab === "vendors" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Vendor management</b> attaches vendor jobs to work orders and
                enforces contract approvals.
              </div>
              <div className="muted">
                Invoices are matched and audited end-to-end.
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Vendor Scorecard",
                    msg: "Opened vendor performance scorecards (mock).",
                  })
                }
              >
                Open Vendor Scorecards
              </Button>
            </div>
          ) : null}
        </Card>

        <Card
          title="Active Work Orders"
          subtitle="A realistic table with dispatch actions"
          right={
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Export",
                  msg: "Exported work orders CSV for field leads.",
                })
              }
            >
              Export
            </Button>
          }
        >
          <Table columns={cols} rows={workOrders} />
        </Card>
      </div>

      {/* New Work Order */}
      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="Create New Work Order"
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
                  title: "WO Created",
                  msg: "Work order created and queued for dispatch with SLA + audit.",
                });
                setOpenNew(false);
              }}
            >
              Create Work Order
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Asset/System"
            value={"Traffic Signal"}
            onChange={() => {}}
            options={[
              { value: "Traffic Signal", label: "Traffic Signal" },
              { value: "Water Main", label: "Water Main" },
              { value: "Streetlight", label: "Streetlight" },
              { value: "Waste Pickup", label: "Waste Pickup" },
            ]}
          />
          <Select
            label="Priority"
            value={"P2"}
            onChange={() => {}}
            options={[
              { value: "P1", label: "P1 (Critical)" },
              { value: "P2", label: "P2 (High)" },
              { value: "P3", label: "P3 (Normal)" },
              { value: "P4", label: "P4 (Low)" },
            ]}
          />
          <Input label="Area / Zone" placeholder="e.g., Centro, Sector 7…" />
          <Input
            label="Origin Link"
            placeholder="Case/Incident ID (optional)"
          />
        </div>
        <Divider />
        <Input
          label="Description"
          placeholder="Describe the issue, symptoms, and context…"
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Creating a WO triggers a workflow: validation → crew selection →
          route/ETA → field proof → closure → audit export.
        </div>
      </Modal>

      {/* Detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Work Order Detail — ${detail?.id || ""}`}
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
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Proof Requested",
                    msg: "Requested field proof (photos + timestamp + parts) before closure.",
                  })
                }
              >
                Request Proof
              </Button>
              <Button
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Completion Draft",
                    msg: "Drafted completion report with parts used + cost + sign-off.",
                  })
                }
              >
                Draft Completion Report
              </Button>
            </div>
          </div>
        }
      >
        {detail ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              className="grid"
              style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}
            >
              <Card title="WO Core" subtitle="Dispatch and SLA">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <div>
                    <span className="muted">Asset</span>
                    <br />
                    <b>{detail.asset}</b>
                  </div>
                  <div>
                    <span className="muted">Status</span>
                    <br />
                    <Badge tone={woTone(detail.status)}>{detail.status}</Badge>
                  </div>
                  <div>
                    <span className="muted">Priority</span>
                    <br />
                    <b>{detail.priority}</b>
                  </div>
                </div>
              </Card>
              <Card title="Crew" subtitle="Assignment + ETA">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <div>
                    <span className="muted">Crew</span>
                    <br />
                    <b>{detail.crew}</b>
                  </div>
                  <div>
                    <span className="muted">ETA</span>
                    <br />
                    <b>{detail.eta}</b>
                  </div>
                  <div>
                    <span className="muted">Area</span>
                    <br />
                    <b>{detail.area}</b>
                  </div>
                </div>
              </Card>
              <Card title="Links" subtitle="Origin and traceability">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <div>
                    <span className="muted">Incident</span>
                    <br />
                    <b>{detail.incidentLink || "—"}</b>
                  </div>
                  <div>
                    <span className="muted">Permit</span>
                    <br />
                    <b>{detail.permitLink || "—"}</b>
                  </div>
                  <div>
                    <span className="muted">Estimated Cost</span>
                    <br />
                    <b>${detail.estCost}</b>
                  </div>
                </div>
              </Card>
            </div>

            <Card
              title="Parts + Safety"
              subtitle="Inventory and field protocols"
            >
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                {detail.parts.map((p) => (
                  <Badge key={p} tone="neutral">
                    {p}
                  </Badge>
                ))}
              </div>
              <Divider />
              <div>
                <b>Safety:</b> {detail.safety}
              </div>
              <div className="muted" style={{ marginTop: 6 }}>
                Field actions are recorded for audit: who did what, when, where,
                and what parts were consumed.
              </div>
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Escalation",
                      msg: "Escalation drafted due to SLA risk.",
                    })
                  }
                >
                  Escalate
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Cost Capture",
                      msg: "Cost capture enabled: labor + parts + vendor line items.",
                    })
                  }
                >
                  Enable Cost Capture
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Audit Pack",
                      msg: "Prepared WO evidence pack and export template.",
                    })
                  }
                >
                  Prepare Audit Pack
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
