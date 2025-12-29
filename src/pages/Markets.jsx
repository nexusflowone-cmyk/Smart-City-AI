import React, { useState } from "react";
import TopBar from "../components/TopBar";
import { Badge, Button, Card, Divider, Input, Modal, Tabs } from "../ui";
import Table from "../components/Table";

export default function Markets({ data }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("catalog");

  const rows = data.queues.serviceCases;
  const cols = [
    { key: "id", label: "Case" },
    { key: "type", label: "Service Type" },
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
        title="Service Marketplace (311 + Case Management)"
        subtitle="Citizen service intake, routing, SLAs, escalations, and cross-department resolution"
        primaryLabel="Create Case"
        onPrimary={() => setOpen(true)}
      />

      <div className="grid grid-2">
        <Card
          title="Service Catalog"
          subtitle="Configure categories, owners, routing rules, and SLA ladders"
          right={<Badge tone="neutral">L10</Badge>}
        >
          <Tabs
            tabs={[
              { id: "catalog", label: "Catalog" },
              { id: "routing", label: "Routing Rules" },
              { id: "sla", label: "SLA / Escalations" },
              { id: "integrations", label: "Integrations" },
            ]}
            active={tab}
            onChange={setTab}
          />
          <Divider />
          {tab === "catalog" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Examples:</b> potholes, streetlights, trash pickup, noise,
                public safety reports, permit questions.
              </div>
              <div className="muted">
                Each category maps to a workflow template and creates tasks
                across InfraNet, Permits, Utilities, or Finance.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Catalog Updated",
                      msg: "Published new service categories with approval gate.",
                    })
                  }
                >
                  Publish Catalog
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "SLA Ladder",
                      msg: "Drafted SLA ladder for P1/P2 categories.",
                    })
                  }
                >
                  Edit SLA Ladder
                </Button>
              </div>
            </div>
          ) : null}

          {tab === "routing" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Routing:</b> determine owner by location, category, time, and
                priority.
              </div>
              <div className="muted">
                Rules can also call the policy engine: route requests containing
                sensitive data to restricted queues.
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Routing Wizard",
                    msg: "Opened routing wizard with geo zones + departments.",
                  })
                }
              >
                Open Routing Wizard
              </Button>
            </div>
          ) : null}

          {tab === "sla" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>SLA automation:</b> escalation + notifications + auto
                reassignment.
              </div>
              <div className="muted">
                Uses workflow orchestrator (L21) to enforce timers and
                compensation steps.
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "SLA Simulator",
                    msg: "Simulated SLA impact for policy changes.",
                  })
                }
              >
                Run SLA Simulation
              </Button>
            </div>
          ) : null}

          {tab === "integrations" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Integrations:</b> citizen portal, SMS/email, GIS, call
                center, incident system.
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Integration Catalog",
                    msg: "Opened integration catalog and API keys.",
                  })
                }
              >
                Open Integration Catalog
              </Button>
            </div>
          ) : null}
        </Card>

        <Card
          title="Live Case Queue"
          subtitle="Triage and manage service cases with a realistic operations view"
          right={
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "good",
                  title: "Batch Triage",
                  msg: "Prepared triage batch for current queue.",
                })
              }
            >
              Batch Triage
            </Button>
          }
        >
          <Table columns={cols} rows={rows} />
        </Card>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create New Service Case"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Case Created",
                  msg: "New case created and routed to department queue with SLA timers.",
                });
                setOpen(false);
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
            label="Category"
            placeholder="e.g., pothole, streetlight, trash…"
          />
          <Input label="Priority" placeholder="P1 / P2 / P3 / P4" />
          <Input label="Location" placeholder="address or intersection" />
          <Input label="Citizen Contact" placeholder="optional" />
        </div>
        <Divider />
        <Input
          label="Description"
          placeholder="Describe the issue and context…"
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Submitting creates an auditable workflow: intake → validation →
          routing → assignment → completion → citizen notification.
        </div>
      </Modal>
    </>
  );
}
