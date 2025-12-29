// src/pages/Pipelines.jsx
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

function toneState(s) {
  const v = String(s || "").toLowerCase();
  if (v.includes("healthy") || v.includes("running") || v.includes("synced"))
    return "good";
  if (v.includes("degraded") || v.includes("warning") || v.includes("late"))
    return "warn";
  if (v.includes("failed") || v.includes("blocked")) return "bad";
  return "neutral";
}

function toneClass(c) {
  const v = String(c || "").toLowerCase();
  if (v.includes("pii") || v.includes("phi") || v.includes("pci"))
    return "warn";
  if (v.includes("public") || v.includes("open")) return "good";
  return "neutral";
}

export default function Pipelines({ data }) {
  const [tab, setTab] = useState("pipelines");
  const [openNewPipe, setOpenNewPipe] = useState(false);
  const [openTopic, setOpenTopic] = useState(false);
  const [openExport, setOpenExport] = useState(false);
  const [openCdc, setOpenCdc] = useState(false);
  const [openDetail, setOpenDetail] = useState(null);

  const dp = data.dataPlatform || {};
  const pipes = dp.pipelines || [];
  const topics = dp.eventTopics || [];
  const exports = dp.exports || [];
  const cdcJobs = dp.cdcJobs || [];
  const dq = dp.dataQuality || [];
  const openData = dp.openData || [];

  const series = useMemo(() => {
    const ing = [120, 140, 135, 150, 160, 175, 190, 185, 205, 220].map(
      (v, i) => ({ x: i, value: v })
    );
    const lag = [9, 10, 10, 9, 8, 9, 7, 7, 6, 6].map((v, i) => ({
      x: i,
      value: v,
    }));
    const exp = [12, 14, 16, 13, 15, 18, 19, 20, 21, 22].map((v, i) => ({
      x: i,
      value: v,
    }));
    return [
      { name: "Ingested Events (k)", data: ing },
      { name: "Pipeline Lag (min)", data: lag },
      { name: "Exports Published", data: exp },
    ];
  }, []);

  const kpis = useMemo(() => {
    const unhealthy = pipes.filter((p) =>
      String(p.status).toLowerCase().includes("failed")
    ).length;
    const late = pipes.filter((p) =>
      String(p.status).toLowerCase().includes("late")
    ).length;
    const locked = topics.filter((t) =>
      String(t.contractState).toLowerCase().includes("locked")
    ).length;
    return [
      { label: "Pipelines", value: String(pipes.length || 18), delta: +4.0 },
      {
        label: "Late Pipelines",
        value: String(late || 2),
        delta: late > 3 ? +12 : +3,
      },
      {
        label: "Failed Pipelines",
        value: String(unhealthy || 1),
        delta: unhealthy ? +7 : -3,
      },
      { label: "Locked Contracts", value: String(locked || 8), delta: +1.0 },
    ];
  }, [pipes, topics]);

  const pipeRows = useMemo(() => {
    return (pipes || []).map((p, idx) => ({
      ...p,
      id: p.id || `PIPE-${1000 + idx}`,
      domain:
        p.domain ||
        (idx % 5 === 0
          ? "Utilities"
          : idx % 5 === 1
          ? "Mobility"
          : idx % 5 === 2
          ? "Permits"
          : idx % 5 === 3
          ? "Wallet"
          : "InfraNet"),
      source: p.source || (idx % 3 ? "Kafka/Events" : "DB CDC"),
      sink: p.sink || (idx % 2 ? "Event Lake" : "Query Fabric"),
      status:
        p.status ||
        (idx % 6 === 0 ? "failed" : idx % 6 === 1 ? "late" : "healthy"),
      lastRun: p.lastRun || (idx % 2 ? "Today 14:55" : "Today 13:20"),
      freshnessSla: p.freshnessSla || (idx % 2 ? "15m" : "30m"),
      residency: p.residency || (idx % 2 ? "MX-North" : "MX-Sovereign"),
      classification:
        p.classification ||
        (idx % 3 === 0 ? "PII" : idx % 3 === 1 ? "Internal" : "Open"),
      owner: p.owner || (idx % 2 ? "data_platform" : "domain_ops"),
      runCost: p.runCost || (idx % 2 ? "$18.40/day" : "$7.90/day"),
    }));
  }, [pipes]);

  const pipeCols = [
    { key: "id", label: "Pipeline" },
    { key: "domain", label: "Domain" },
    { key: "source", label: "Source" },
    { key: "sink", label: "Sink" },
    { key: "freshnessSla", label: "Freshness SLA" },
    {
      key: "classification",
      label: "Data Class",
      render: (r) => (
        <Badge tone={toneClass(r.classification)}>{r.classification}</Badge>
      ),
    },
    { key: "residency", label: "Residency" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneState(r.status)}>{r.status}</Badge>,
    },
    { key: "lastRun", label: "Last Run" },
    {
      key: "__a",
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
                tone: "warn",
                title: "Backfill",
                msg: `Backfill queued for ${r.id}: policy gates → residency checks → DQ → publish.`,
              })
            }
          >
            Backfill
          </Button>
          <Button
            size="sm"
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Run Now",
                msg: `Manual run requested for ${r.id}. Execution recorded in audit ledger.`,
              })
            }
          >
            Run
          </Button>
        </div>
      ),
    },
  ];

  const topicRows = useMemo(() => {
    return (topics || []).map((t, idx) => ({
      ...t,
      name:
        t.name ||
        `city.${idx % 2 ? "ops" : "citizen"}.${
          idx % 3 ? "events" : "commands"
        }.${idx % 5}`,
      owner: t.owner || (idx % 2 ? "platform_contracts" : "domain_team"),
      schema: t.schema || `v${1 + (idx % 4)}.${idx % 10}`,
      contractState:
        t.contractState ||
        (idx % 3 === 0 ? "locked" : idx % 3 === 1 ? "review" : "draft"),
      pii: t.pii || (idx % 4 === 0 ? "PII" : "No"),
      retention: t.retention || (idx % 3 ? "90d" : "365d"),
      dlq: t.dlq || `dlq.${idx}`,
      partitions: t.partitions || (idx % 2 ? 12 : 6),
    }));
  }, [topics]);

  const topicCols = [
    { key: "name", label: "Topic" },
    { key: "schema", label: "Schema" },
    { key: "owner", label: "Owner" },
    { key: "retention", label: "Retention" },
    {
      key: "pii",
      label: "PII",
      render: (r) => <Badge tone={toneClass(r.pii)}>{r.pii}</Badge>,
    },
    {
      key: "contractState",
      label: "Contract",
      render: (r) => (
        <Badge tone={toneState(r.contractState)}>{r.contractState}</Badge>
      ),
    },
    { key: "partitions", label: "Parts" },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenTopic(true)}
          >
            View Contract
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Change Request",
                msg: `Queued contract change request for ${r.name} with approvals and version bump.`,
              })
            }
          >
            Change
          </Button>
        </div>
      ),
    },
  ];

  const exportRows = useMemo(() => {
    return (exports || []).map((e, idx) => ({
      ...e,
      id: e.id || `EXP-${7000 + idx}`,
      type:
        e.type ||
        (idx % 3 === 0
          ? "Open Data"
          : idx % 3 === 1
          ? "FOIA Pack"
          : "Partner Feed"),
      domain: e.domain || (idx % 2 ? "Permits" : "Utilities"),
      format: e.format || (idx % 2 ? "CSV+JSON" : "Parquet"),
      status:
        e.status ||
        (idx % 4 === 0
          ? "published"
          : idx % 4 === 1
          ? "queued"
          : idx % 4 === 2
          ? "review"
          : "blocked"),
      redaction: e.redaction || (idx % 2 ? "Standard Gov" : "Strict"),
      residency: e.residency || "MX-Sovereign",
      updated: e.updated || (idx % 2 ? "Today 15:01" : "Today 12:02"),
    }));
  }, [exports]);

  const exportCols = [
    { key: "id", label: "Export" },
    { key: "type", label: "Type" },
    { key: "domain", label: "Domain" },
    { key: "format", label: "Format" },
    { key: "redaction", label: "Redaction" },
    { key: "residency", label: "Residency" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneState(r.status)}>{r.status}</Badge>,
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
            onClick={() => setOpenExport(true)}
          >
            Configure
          </Button>
          <Button
            size="sm"
            onClick={() =>
              window.__toast?.({
                tone: "good",
                title: "Publish",
                msg: `Publish requested for ${r.id}: residency gate → redaction → audit entry → delivery.`,
              })
            }
          >
            Publish
          </Button>
        </div>
      ),
    },
  ];

  const cdcRows = useMemo(() => {
    return (cdcJobs || []).map((c, idx) => ({
      ...c,
      id: c.id || `CDC-${300 + idx}`,
      sourceDb: c.sourceDb || (idx % 2 ? "citizen_core" : "permits_core"),
      table:
        c.table ||
        (idx % 3 === 0 ? "cases" : idx % 3 === 1 ? "permits" : "payments"),
      mode: c.mode || (idx % 2 ? "incremental" : "snapshot+incremental"),
      lag: c.lag || (idx % 2 ? "42s" : "2m 10s"),
      status: c.status || (idx % 5 === 0 ? "degraded" : "healthy"),
      sink: c.sink || "event_lake.cdc",
      pii: c.pii || (idx % 4 === 0 ? "PII" : "Internal"),
    }));
  }, [cdcJobs]);

  const cdcCols = [
    { key: "id", label: "CDC Job" },
    { key: "sourceDb", label: "Source DB" },
    { key: "table", label: "Table" },
    { key: "mode", label: "Mode" },
    { key: "sink", label: "Sink" },
    {
      key: "pii",
      label: "Data Class",
      render: (r) => <Badge tone={toneClass(r.pii)}>{r.pii}</Badge>,
    },
    { key: "lag", label: "Lag" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={toneState(r.status)}>{r.status}</Badge>,
    },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpenCdc(true)}
          >
            Tune
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Re-snapshot",
                msg: `Re-snapshot queued for ${r.id}. Residency + DQ checks enforced.`,
              })
            }
          >
            Re-snapshot
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <TopBar
        title="Data Pipelines"
        subtitle="Event lake ingestion, pub/sub contracts, CDC jobs, exports, and open data — governed for residency + audit (L5–L7)"
        primaryLabel="New Pipeline"
        onPrimary={() => setOpenNewPipe(true)}
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenTopic(true)}>
              Event Contracts
            </Button>
            <Button variant="secondary" onClick={() => setOpenExport(true)}>
              New Export
            </Button>
            <Badge tone="neutral">Platform</Badge>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Pipeline Health"
          subtitle="Operations view for platform team"
          right={<Sparkline data={[7, 8, 8, 9, 10, 9, 10, 11, 12, 12]} />}
        >
          <div className="statGrid">
            {kpis.map((k) => (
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
            Pipelines are policy-governed: data classification, residency gates,
            DQ checks, export redactions, and immutable audit entries.
          </div>
        </Card>

        <Card
          title="Throughput & Lag"
          subtitle="Representative metrics for leadership"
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
                  title: "DQ Scan",
                  msg: "Ran DQ scan: missing keys, duplicates, drift, invalid residency routes, contract mismatches.",
                })
              }
            >
              Run DQ Scan
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Cost Report",
                  msg: "Generated pipeline cost report: storage, compute, exports, and backfills.",
                })
              }
            >
              Cost Report
            </Button>
          </div>
        </Card>

        <Card
          title="Sovereign Data Control"
          subtitle="Why a city can defend its data"
          right={<Badge tone="good">Gov Mode</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Contracts:</b> event topics have versioned schemas + change
              gates.
            </div>
            <div>
              <b>Residency:</b> cross-border routing blocked unless policy
              allows.
            </div>
            <div>
              <b>Exports:</b> FOIA/open-data packs enforce redaction profiles
              with audit proofs.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button variant="secondary" onClick={() => setOpenTopic(true)}>
                Contract Registry
              </Button>
              <Button variant="secondary" onClick={() => setOpenExport(true)}>
                Export Policies
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Pipeline Console</div>
            <div className="cardSub">
              Pipelines, topics/contracts, CDC, exports, and governance
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "pipelines", label: "Pipelines" },
                { id: "topics", label: "Event Topics" },
                { id: "cdc", label: "CDC Jobs" },
                { id: "exports", label: "Exports" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "pipelines" ? (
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
                  onClick={() => setOpenNewPipe(true)}
                >
                  Create Pipeline
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Backfill Policy",
                      msg: "Opened backfill policy: rate limits, approvals, cost caps, and residency checks.",
                    })
                  }
                >
                  Backfill Policy
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Freeze Window",
                      msg: "Enabled freeze window for high-risk changes (contract + schema + export).",
                    })
                  }
                >
                  Enable Freeze Window
                </Button>
              </div>
              <Table columns={pipeCols} rows={pipeRows} />
            </>
          ) : null}

          {tab === "topics" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenTopic(true)}>
                  View Registry
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Schema Validation",
                      msg: "Validated schemas: backward-compatibility + PII markers + contract docs.",
                    })
                  }
                >
                  Validate Schemas
                </Button>
              </div>
              <Table columns={topicCols} rows={topicRows} />
            </>
          ) : null}

          {tab === "cdc" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenCdc(true)}>
                  Tune CDC
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "CDC Audit Export",
                      msg: "Exported CDC job ledger: lag, errors, and replay proofs.",
                    })
                  }
                >
                  Export CDC Ledger
                </Button>
              </div>
              <Table columns={cdcCols} rows={cdcRows} />
            </>
          ) : null}

          {tab === "exports" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenExport(true)}>
                  Configure Export
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Redaction Scan",
                      msg: "Ran redaction scan on export templates: PII/PHI patterns + structured fields.",
                    })
                  }
                >
                  Redaction Scan
                </Button>
              </div>
              <Table columns={exportCols} rows={exportRows} />
            </>
          ) : null}
        </div>
      </div>

      {/* New Pipeline */}
      <Modal
        open={openNewPipe}
        onClose={() => setOpenNewPipe(false)}
        title="Create New Pipeline"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenNewPipe(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Pipeline Created",
                  msg: "Pipeline created with DQ checks, residency enforcement, contract binding, and audit logging.",
                });
                setOpenNewPipe(false);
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
          <Select
            label="Domain"
            value={"Utilities"}
            onChange={() => {}}
            options={[
              { value: "Utilities", label: "Utilities" },
              { value: "Mobility", label: "Mobility" },
              { value: "Permits", label: "Permits" },
              { value: "Wallet", label: "Wallet" },
              { value: "InfraNet", label: "InfraNet" },
              { value: "Community", label: "Community" },
              { value: "Policy", label: "Policy" },
            ]}
          />
          <Select
            label="Source Type"
            value={"Kafka/Events"}
            onChange={() => {}}
            options={[
              { value: "Kafka/Events", label: "Kafka/Events" },
              { value: "DB CDC", label: "DB CDC" },
              { value: "Batch Upload", label: "Batch Upload" },
              { value: "Partner API", label: "Partner API" },
              { value: "GIS Feed", label: "GIS Feed" },
            ]}
          />
          <Select
            label="Sink"
            value={"Event Lake"}
            onChange={() => {}}
            options={[
              { value: "Event Lake", label: "Event Lake" },
              { value: "Query Fabric", label: "Query Fabric" },
              { value: "Semantic Cache", label: "Semantic Cache" },
              { value: "Open Data", label: "Open Data" },
            ]}
          />
          <Select
            label="Data Classification"
            value={"Internal"}
            onChange={() => {}}
            options={[
              { value: "Open", label: "Open" },
              { value: "Internal", label: "Internal" },
              { value: "PII", label: "PII" },
              { value: "PHI", label: "PHI" },
              { value: "PCI", label: "PCI" },
            ]}
          />
          <Select
            label="Residency Region"
            value={"MX-Sovereign"}
            onChange={() => {}}
            options={[
              { value: "MX-Sovereign", label: "MX-Sovereign" },
              { value: "MX-North", label: "MX-North" },
              { value: "MX-Central", label: "MX-Central" },
            ]}
          />
          <Input label="Freshness SLA" placeholder="e.g., 15m" />
        </div>
        <Divider />
        <TextArea
          label="Checks & Notes"
          rows={7}
          placeholder="Define DQ checks, schema contract binding, export rules, and any backfill constraints..."
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Smart City AI pipelines bind to event contracts and are promoted
          through governance gates for safe production changes.
        </div>
      </Modal>

      {/* Topic */}
      <Modal
        open={openTopic}
        onClose={() => setOpenTopic(false)}
        title="Event Contract Registry"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenTopic(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="muted">
          Topics are governed with versioned schemas, backward-compatibility
          checks, PII markers, and change-control approvals.
        </div>
        <Divider />
        <TextArea
          label="Contract Example (Doc Stub)"
          rows={12}
          defaultValue={
            "Topic: city.ops.events.work_order_created\nSchema: v2.4\nFields:\n- eventId (uuid)\n- occurredAt (iso)\n- tenantId\n- assetId\n- workOrderId\n- priority\n- geo (lat,lng)\n- dataClass (Internal)\n\nRules:\n- Backward compatible changes only without major bump\n- PII fields prohibited (enforced)\n- Residency: MX-Sovereign only\n\nAudit:\n- Change requests require approvals and sign-off\n"
          }
        />
      </Modal>

      {/* Export */}
      <Modal
        open={openExport}
        onClose={() => setOpenExport(false)}
        title="Configure Export"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenExport(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Export Configured",
                  msg: "Export configured with redaction + residency gates + audit entries.",
                });
                setOpenExport(false);
              }}
            >
              Save
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Select
            label="Export Type"
            value={"Open Data"}
            onChange={() => {}}
            options={[
              { value: "Open Data", label: "Open Data" },
              { value: "FOIA Pack", label: "FOIA Pack" },
              { value: "Partner Feed", label: "Partner Feed" },
              { value: "Internal Exec Pack", label: "Internal Exec Pack" },
            ]}
          />
          <Select
            label="Domain"
            value={"Utilities"}
            onChange={() => {}}
            options={[
              { value: "Utilities", label: "Utilities" },
              { value: "Mobility", label: "Mobility" },
              { value: "Permits", label: "Permits" },
              { value: "Wallet", label: "Wallet" },
              { value: "InfraNet", label: "InfraNet" },
              { value: "Community", label: "Community" },
              { value: "Policy", label: "Policy" },
            ]}
          />
          <Select
            label="Format"
            value={"CSV+JSON"}
            onChange={() => {}}
            options={[
              { value: "CSV+JSON", label: "CSV+JSON" },
              { value: "Parquet", label: "Parquet" },
              { value: "PDF Pack", label: "PDF Pack" },
              { value: "API Feed", label: "API Feed" },
            ]}
          />
          <Select
            label="Redaction Profile"
            value={"Standard Gov"}
            onChange={() => {}}
            options={[
              { value: "Standard Gov", label: "Standard Gov" },
              { value: "Strict", label: "Strict" },
              { value: "Internal Only", label: "Internal Only" },
            ]}
          />
          <Select
            label="Residency"
            value={"MX-Sovereign"}
            onChange={() => {}}
            options={[
              { value: "MX-Sovereign", label: "MX-Sovereign" },
              { value: "MX-North", label: "MX-North" },
              { value: "MX-Central", label: "MX-Central" },
            ]}
          />
          <Input label="Schedule" placeholder="e.g., daily 02:00" />
        </div>
        <Divider />
        <TextArea
          label="Scope"
          rows={8}
          placeholder="Describe what records and fields are included; mention exclusions and redactions..."
        />
      </Modal>

      {/* CDC */}
      <Modal
        open={openCdc}
        onClose={() => setOpenCdc(false)}
        title="Tune CDC Job"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenCdc(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "CDC Updated",
                  msg: "CDC parameters updated. Change queued for governance approval and staged rollout.",
                });
                setOpenCdc(false);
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
          <Input label="Job ID" placeholder="CDC-301" />
          <Select
            label="Mode"
            value={"snapshot+incremental"}
            onChange={() => {}}
            options={[
              { value: "incremental", label: "incremental" },
              { value: "snapshot+incremental", label: "snapshot+incremental" },
            ]}
          />
          <Input label="Batch Size" placeholder="e.g., 5000" />
          <Input label="Max Lag Threshold" placeholder="e.g., 5m" />
        </div>
        <Divider />
        <TextArea
          label="Notes"
          rows={6}
          placeholder="Explain change reason; include rollback plan and verification steps..."
        />
      </Modal>

      {/* Pipeline Detail */}
      <Modal
        open={!!openDetail}
        onClose={() => setOpenDetail(null)}
        title={`Pipeline Detail — ${openDetail?.id || ""}`}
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
                    title: "Change Request",
                    msg: "Opened change request: version bump + approvals + staged rollout.",
                  })
                }
              >
                Change Request
              </Button>
              <Button
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Run Triggered",
                    msg: "Triggered pipeline run. Execution + outputs logged.",
                  })
                }
              >
                Run Now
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
              <Card title="Identity" subtitle="Ownership + domain">
                <div>
                  <span className="muted">Domain</span>
                  <br />
                  <b>{openDetail.domain}</b>
                </div>
                <Divider />
                <div>
                  <span className="muted">Owner</span>
                  <br />
                  <b>{openDetail.owner}</b>
                </div>
              </Card>
              <Card title="Governance" subtitle="Classification + residency">
                <div>
                  <span className="muted">Data Class</span>
                  <br />
                  <Badge tone={toneClass(openDetail.classification)}>
                    {openDetail.classification}
                  </Badge>
                </div>
                <Divider />
                <div>
                  <span className="muted">Residency</span>
                  <br />
                  <b>{openDetail.residency}</b>
                </div>
              </Card>
              <Card title="Runtime" subtitle="Status + cost">
                <div>
                  <span className="muted">Status</span>
                  <br />
                  <Badge tone={toneState(openDetail.status)}>
                    {openDetail.status}
                  </Badge>
                </div>
                <Divider />
                <div>
                  <span className="muted">Run Cost</span>
                  <br />
                  <b>{openDetail.runCost}</b>
                </div>
              </Card>
            </div>

            <Card
              title="Pipeline Definition"
              subtitle="What platform engineers maintain"
            >
              <TextArea
                rows={14}
                defaultValue={
                  "Steps:\n1) Contract bind: validate incoming schema (topic → schema registry)\n2) Residency gate: route allowed regions only\n3) Data Quality: key presence, uniqueness, drift checks\n4) Enrichment: join reference data from Knowledge Graph / MDM\n5) Publish: write to event lake + publish derived topics\n6) Export triggers: open-data/FOIA feeds (if permitted)\n\nAlerts:\n- Lag > SLA\n- DQ failures above threshold\n- Contract mismatch\n- Residency violation attempt\n\nRollbacks:\n- Disable publish\n- Switch to last stable contract version\n- Re-run backfill with approvals"
                }
              />
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "DQ Rules",
                      msg: "Opened DQ ruleset and thresholds (versioned).",
                    })
                  }
                >
                  DQ Rules
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Audit Trace",
                      msg: "Opened audit trace: contract, runs, exports, and access events.",
                    })
                  }
                >
                  Audit Trace
                </Button>
                <Button
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Export Preview",
                      msg: "Generated sanitized export preview (mock) with redactions applied.",
                    })
                  }
                >
                  Export Preview
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
