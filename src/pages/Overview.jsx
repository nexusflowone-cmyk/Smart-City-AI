// src/pages/Overview.jsx
import React, { useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import TickerTape from "../components/TickerTape";
import LineChart from "../components/LineChart";
import Table from "../components/Table";
import { Badge, Button, Card, Divider, Sparkline, Stat, Tabs } from "../ui";

export default function Overview({ data, onOpenCmd }) {
  const [tab, setTab] = useState("exec");
  const { tenant, user, kpis, alerts, queues, planning, liveStatus } = data;

  const chartSeries = useMemo(
    () => [
      {
        name: "Service Cases",
        data: kpis[0].spark.map((v, i) => ({ x: i, value: v })),
      },
      {
        name: "Work Orders",
        data: kpis[2].spark.map((v, i) => ({ x: i, value: v })),
      },
      {
        name: "Payments",
        data: kpis[4].spark.map((v, i) => ({ x: i, value: v })),
      },
    ],
    [kpis]
  );

  const colsAlerts = [
    {
      key: "severity",
      label: "Severity",
      render: (r) => (
        <Badge
          tone={
            r.severity === "high"
              ? "bad"
              : r.severity === "medium"
              ? "warn"
              : "neutral"
          }
        >
          {r.severity.toUpperCase()}
        </Badge>
      ),
    },
    { key: "title", label: "Alert" },
    { key: "domain", label: "Domain" },
    { key: "time", label: "Time" },
    {
      key: "action",
      label: "Suggested Action",
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            window.__toast?.({
              tone: "good",
              title: r.action,
              msg: `Created draft action for ${r.title}`,
            })
          }
        >
          {r.action}
        </Button>
      ),
    },
  ];

  const colsCases = [
    { key: "id", label: "Case ID" },
    { key: "type", label: "Type" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge
          tone={
            r.status === "triage"
              ? "warn"
              : r.status === "assigned"
              ? "neutral"
              : "good"
          }
        >
          {r.status}
        </Badge>
      ),
    },
    { key: "sla", label: "SLA" },
    { key: "area", label: "Area" },
    { key: "priority", label: "Priority" },
    { key: "updated", label: "Updated" },
  ];

  return (
    <>
      <TopBar
        title="City Command Center"
        subtitle={`${tenant.name} • ${tenant.region} • ${tenant.environment} • Data Residency: ${tenant.dataResidency}`}
        primaryLabel="Create Action"
        onPrimary={() =>
          window.__toast?.({
            tone: "good",
            title: "Action Created",
            msg: "Draft action created in Workflow Orchestrator (L21).",
          })
        }
        right={
          <Button variant="secondary" onClick={onOpenCmd}>
            Open Commands
          </Button>
        }
      />

      <TickerTape liveStatus={liveStatus} />

      <div className="grid grid-3" style={{ marginTop: 12 }}>
        {kpis.slice(0, 6).map((k) => (
          <Card
            key={k.id}
            title={k.label}
            subtitle="Last 10 intervals"
            right={<Sparkline data={k.spark} />}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 900 }}>{k.value}</div>
              <Badge tone={k.delta > 0 ? "good" : "bad"}>
                {k.delta > 0 ? `+${k.delta}%` : `${k.delta}%`}
              </Badge>
            </div>
            <Divider />
            <div className="muted">
              This KPI is derived from event streams + domain ledgers. Click
              “Create Action” to open a workflow that assigns owners, SLAs, and
              audit trail.
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        <Card
          title="Cross-Domain Trendline"
          subtitle="Service load, infrastructure activity, and payments"
          right={<Badge tone="neutral">Live</Badge>}
        >
          <LineChart series={chartSeries} />
          <Divider />
          <div className="muted">
            Each series is backed by the event lake + search index. In
            production this would be sourced from analytics queries with
            policy-governed access.
          </div>
        </Card>

        <Card
          title="Executive Brief"
          subtitle={`Signed in as: ${user.name} • ${user.role}`}
          right={<Badge tone="good">Operational</Badge>}
        >
          <Tabs
            tabs={[
              { id: "exec", label: "Executive Summary" },
              { id: "ops", label: "Ops Priorities" },
              { id: "risk", label: "Risk/Compliance" },
            ]}
            active={tab}
            onChange={setTab}
          />
          <Divider />

          {tab === "exec" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>What’s happening now:</b> The city is operating within normal
                parameters with <b>{data.liveStatus.incidentsOpen}</b> open
                incidents and an event bus latency of{" "}
                <b>{data.liveStatus.eventBusLagMs}ms</b>.
              </div>
              <div>
                <b>Citizen load:</b> Current open service cases:{" "}
                <b>{data.kpis[0].value}</b>. Permit queue:{" "}
                <b>{data.kpis[1].value}</b>.
              </div>
              <div>
                <b>Infrastructure posture:</b> Active work orders:{" "}
                <b>{data.kpis[2].value}</b>. Utilities outages:{" "}
                <b>{data.kpis[3].value}</b>.
              </div>
              <div>
                <b>Financial posture:</b> Collections today:{" "}
                <b>{data.kpis[4].value}</b>. Exceptions:{" "}
                <b>{data.kpis[5].value}</b>.
              </div>
              <div className="muted">
                Use “Commands” to: dispatch crews, open FOIA packs, approve
                permits, run a policy impact simulation, or trigger a benefits
                disbursement workflow.
              </div>
            </div>
          ) : null}

          {tab === "ops" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Priority 1:</b> Resolve P1 incidents (signal outage, water
                anomaly) with InfraNet dispatch + public notifications.
              </div>
              <div>
                <b>Priority 2:</b> Reduce search index lag — ensure operational
                dashboards remain current.
              </div>
              <div>
                <b>Priority 3:</b> Clear permit finance holds by linking fees to
                Wallet Pro and validating vendor payments.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "War Room Opened",
                      msg: "Incident room created with owners + timeline.",
                    })
                  }
                >
                  Open War Room
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Dispatch Plan",
                      msg: "Dispatch plan drafted for Crew 12 and Crew 4.",
                    })
                  }
                >
                  Draft Dispatch Plan
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Notify Citizens",
                      msg: "Prepared citizen notifications for affected zones.",
                    })
                  }
                >
                  Prepare Notifications
                </Button>
              </div>
            </div>
          ) : null}

          {tab === "risk" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Compliance exceptions:</b> {data.kpis[5].value} exceptions
                require review (retention policy, data classification, or
                cross-border access requests).
              </div>
              <div>
                <b>Audit ledger:</b> Ledger writes are{" "}
                {data.liveStatus.auditLedgerWriteOk ? "healthy" : "failing"}.
              </div>
              <div>
                <b>FOIA:</b> Evidence packs and exports are available under
                Compliance & Audit.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "FOIA Pack Opened",
                      msg: "Redaction queue opened. Policy checks applied.",
                    })
                  }
                >
                  Open FOIA Pack
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Retention Report",
                      msg: "Generated retention schedule attestations.",
                    })
                  }
                >
                  Generate Retention Report
                </Button>
              </div>
            </div>
          ) : null}
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        <Card
          title="Priority Alerts"
          subtitle="Operational signals from utilities, mobility, compliance"
          right={
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Alert Rules",
                  msg: "Opened alert routing rules & escalation ladder.",
                })
              }
            >
              Routing Rules
            </Button>
          }
        >
          <Table columns={colsAlerts} rows={alerts} />
        </Card>

        <Card
          title="311 Service Queue"
          subtitle="Cases routed through Service Marketplace (L10) with SLAs"
          right={
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Bulk Triage",
                  msg: "Prepared triage batch workflow for 25 cases.",
                })
              }
            >
              Bulk Triage
            </Button>
          }
        >
          <Table columns={colsCases} rows={queues.serviceCases} />
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        <Card
          title="City KPI Snapshot"
          subtitle="Derived from Digital Twin + operational layers"
          right={<Badge tone="neutral">OmniWorld KPIs</Badge>}
        >
          <div className="statGrid">
            {planning.cityKpis.map((x) => (
              <Stat key={x.label} label={x.label} value={x.value} />
            ))}
          </div>
          <Divider />
          <div className="muted">
            These KPIs are typically computed by simulation outputs, operational
            telemetry, and finance reconciliation. Here they’re mocked but wired
            as if real.
          </div>
        </Card>

        <Card
          title="Active Planning Scenarios"
          subtitle="CitiPlan AI simulation + evidence packs"
          right={
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "New Scenario",
                  msg: "Scenario wizard launched with GIS artifacts + budget checks.",
                })
              }
            >
              New Scenario
            </Button>
          }
        >
          <Table
            columns={[
              { key: "id", label: "Scenario" },
              { key: "name", label: "Name" },
              {
                key: "impact",
                label: "Impact",
                render: (r) => (
                  <Badge tone={r.impact === "High" ? "warn" : "neutral"}>
                    {r.impact}
                  </Badge>
                ),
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
            ]}
            rows={planning.scenarios}
          />
        </Card>
      </div>
    </>
  );
}
