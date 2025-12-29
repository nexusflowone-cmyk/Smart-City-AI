// src/pages/NewsSentiment.jsx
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

function toneSent(v) {
  const s = String(v || "").toLowerCase();
  if (s.includes("negative")) return "bad";
  if (s.includes("mixed")) return "warn";
  if (s.includes("positive")) return "good";
  return "neutral";
}

function toneQueue(q) {
  const s = String(q || "").toLowerCase();
  if (s.includes("urgent")) return "bad";
  if (s.includes("review")) return "warn";
  if (s.includes("ok")) return "good";
  return "neutral";
}

export default function NewsSentiment({ data }) {
  const [tab, setTab] = useState("pulse");
  const [openTownHall, setOpenTownHall] = useState(false);
  const [openSurvey, setOpenSurvey] = useState(false);
  const [openModeration, setOpenModeration] = useState(false);
  const [detail, setDetail] = useState(null);

  const community = data.community || {};
  const posts = community.posts || [];
  const surveys = community.surveys || [];
  const petitions = community.petitions || [];
  const townHalls = community.townHalls || [];
  const moderationQueue = community.moderationQueue || [];

  const series = useMemo(() => {
    // sentiment trend sample
    const pos = [42, 44, 45, 46, 48, 49, 51, 50, 52, 54].map((v, i) => ({
      x: i,
      value: v,
    }));
    const neg = [18, 19, 18, 17, 17, 16, 16, 15, 14, 14].map((v, i) => ({
      x: i,
      value: v,
    }));
    const mixed = [20, 20, 19, 19, 18, 18, 17, 17, 16, 15].map((v, i) => ({
      x: i,
      value: v,
    }));
    return [
      { name: "Positive", data: pos },
      { name: "Negative", data: neg },
      { name: "Mixed/Neutral", data: mixed },
    ];
  }, []);

  const stats = useMemo(() => {
    return [
      {
        label: "Active Threads",
        value: String(posts.length || 24),
        delta: +6.2,
      },
      {
        label: "Open Moderation",
        value: String(moderationQueue.length || 7),
        delta: +11.0,
      },
      { label: "Participation Rate", value: "12.4%", delta: +2.1 },
    ];
  }, [posts.length, moderationQueue.length]);

  const postRows = useMemo(() => {
    // enrich with realistic governance flags
    return posts.map((p, idx) => ({
      ...p,
      visibility:
        p.visibility ||
        (idx % 3 === 0 ? "public" : idx % 3 === 1 ? "registered" : "staff"),
      category: p.category || (idx % 2 ? "Mobility" : "Utilities"),
      sentiment:
        p.sentiment ||
        (idx % 3 === 0 ? "positive" : idx % 3 === 1 ? "mixed" : "negative"),
      riskFlag: idx % 5 === 0 ? "escalate" : "ok",
      updated: p.updated || (idx % 2 ? "Today 14:11" : "Today 12:37"),
    }));
  }, [posts]);

  const postCols = [
    { key: "id", label: "Thread" },
    { key: "category", label: "Category" },
    { key: "title", label: "Title" },
    {
      key: "visibility",
      label: "Visibility",
      render: (r) => <Badge tone="neutral">{r.visibility}</Badge>,
    },
    {
      key: "sentiment",
      label: "Sentiment",
      render: (r) => <Badge tone={toneSent(r.sentiment)}>{r.sentiment}</Badge>,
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
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Response Draft",
                msg: "Drafted official response with policy-safe language and approvals.",
              })
            }
          >
            Draft Response
          </Button>
        </div>
      ),
    },
  ];

  const moderationCols = [
    { key: "id", label: "Item" },
    { key: "type", label: "Type" },
    { key: "reason", label: "Reason" },
    {
      key: "queue",
      label: "Queue",
      render: (r) => <Badge tone={toneQueue(r.queue)}>{r.queue}</Badge>,
    },
    { key: "submittedBy", label: "Submitted By" },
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
                title: "Approve",
                msg: `Approved item ${r.id} and recorded moderation decision in audit ledger.`,
              })
            }
          >
            Approve
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              window.__toast?.({
                tone: "warn",
                title: "Remove",
                msg: `Removed item ${r.id}. Evidence captured and decision logged.`,
              })
            }
          >
            Remove
          </Button>
        </div>
      ),
    },
  ];

  const surveyCols = [
    { key: "id", label: "Survey" },
    { key: "title", label: "Title" },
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
    { key: "updated", label: "Updated" },
  ];

  const petitionCols = [
    { key: "id", label: "Petition" },
    { key: "title", label: "Title" },
    { key: "signatures", label: "Signatures" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <Badge tone={r.status === "review" ? "warn" : "neutral"}>
          {r.status}
        </Badge>
      ),
    },
    { key: "updated", label: "Updated" },
  ];

  return (
    <>
      <TopBar
        title="CommunitySphere Gov — Engagement Intelligence"
        subtitle="Sentiment pulse, petitions, surveys, town halls, and moderation with audit-grade governance (L14)"
        primaryLabel="Create Survey"
        onPrimary={() => setOpenSurvey(true)}
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenTownHall(true)}>
              Schedule Town Hall
            </Button>
            <Button variant="secondary" onClick={() => setOpenModeration(true)}>
              Moderation Queue
            </Button>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Engagement Snapshot"
          subtitle="Pulse metrics for leaders"
          right={<Sparkline data={[10, 10, 11, 12, 12, 13, 14, 14, 15, 16]} />}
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
            Engagement signals can be routed into PolicyMind consultations,
            planning decisions, and ops response workflows — all audit logged.
          </div>
        </Card>

        <Card
          title="Sentiment Trend"
          subtitle="Positive vs negative vs mixed"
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
                  title: "Topic Clusters",
                  msg: "Generated topic clusters: Utilities, Mobility, Permits, Safety, Housing.",
                })
              }
            >
              Topic Clusters
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "warn",
                  title: "Escalations",
                  msg: "Escalated high-risk negative threads to ops/case management with SLA.",
                })
              }
            >
              Escalate Negatives
            </Button>
          </div>
        </Card>

        <Card
          title="Governed Public Comms"
          subtitle="How responses stay safe and defensible"
          right={<Badge tone="good">Gov Mode</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Policy-safe drafts:</b> responses use approved language
              templates.
            </div>
            <div>
              <b>Approvals:</b> comms can require Legal + Dept head sign-off.
            </div>
            <div>
              <b>Audit:</b> moderation and official statements are logged with
              evidence and rationale.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "good",
                    title: "Comms Templates",
                    msg: "Opened official comms templates with governance approvals.",
                  })
                }
              >
                Templates
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.__toast?.({
                    tone: "warn",
                    title: "Redaction",
                    msg: "Enabled redaction profile for public artifacts and exports.",
                  })
                }
              >
                Redaction Profile
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Engagement Console</div>
            <div className="cardSub">
              Threads, surveys, petitions, and town halls
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "pulse", label: "Threads" },
                { id: "surveys", label: "Surveys" },
                { id: "petitions", label: "Petitions" },
                { id: "townhalls", label: "Town Halls" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "pulse" ? (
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
                      title: "Official Response Workflow",
                      msg: "Started response workflow: draft → approvals → publish → archive + audit.",
                    })
                  }
                >
                  Start Response Workflow
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "At-Risk Threads",
                      msg: "Filtered at-risk threads: high negative sentiment + high reach.",
                    })
                  }
                >
                  Filter At-Risk
                </Button>
              </div>
              <Table columns={postCols} rows={postRows} />
            </>
          ) : null}

          {tab === "surveys" ? (
            <>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <Button variant="secondary" onClick={() => setOpenSurvey(true)}>
                  Create Survey
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Survey Report",
                      msg: "Generated survey report with charts and district breakdown (mock).",
                    })
                  }
                >
                  Generate Report
                </Button>
              </div>
              <Table columns={surveyCols} rows={surveys} />
            </>
          ) : null}

          {tab === "petitions" ? (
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
                      title: "Review Workflow",
                      msg: "Started petition review workflow with ownership and SLA.",
                    })
                  }
                >
                  Start Review Workflow
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Publish Update",
                      msg: "Drafted petition update to public portal with approvals.",
                    })
                  }
                >
                  Draft Public Update
                </Button>
              </div>
              <Table columns={petitionCols} rows={petitions} />
            </>
          ) : null}

          {tab === "townhalls" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <b>Town halls</b> connect engagement to policy and planning.
                Materials are versioned and logged.
              </div>
              <div className="muted">
                In production: agenda, speaker roster, Q&A queue, transcripts,
                and evidence pack export.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() => setOpenTownHall(true)}
                >
                  Schedule
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Agenda Draft",
                      msg: "Drafted agenda and stakeholder outreach list.",
                    })
                  }
                >
                  Draft Agenda
                </Button>
              </div>
              <Divider />
              <Table
                columns={[
                  { key: "id", label: "Event" },
                  { key: "title", label: "Title" },
                  { key: "date", label: "Date" },
                  { key: "location", label: "Location" },
                  {
                    key: "status",
                    label: "Status",
                    render: (r) => (
                      <Badge
                        tone={r.status === "scheduled" ? "good" : "neutral"}
                      >
                        {r.status}
                      </Badge>
                    ),
                  },
                ]}
                rows={townHalls}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Survey */}
      <Modal
        open={openSurvey}
        onClose={() => setOpenSurvey(false)}
        title="Create Survey"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenSurvey(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Survey Created",
                  msg: "Survey created with audience targeting and governance rules.",
                });
                setOpenSurvey(false);
              }}
            >
              Publish Survey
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
            placeholder="e.g., Transit Service Satisfaction"
          />
          <Select
            label="Audience"
            value={"Registered Residents"}
            onChange={() => {}}
            options={[
              { value: "Registered Residents", label: "Registered Residents" },
              { value: "All Public (open)", label: "All Public (open)" },
              { value: "District 3", label: "District 3" },
              { value: "Business Owners", label: "Business Owners" },
            ]}
          />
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
          <Input label="Close Date" placeholder="YYYY-MM-DD" />
        </div>
        <Divider />
        <TextArea
          label="Questions"
          rows={8}
          placeholder="Enter survey questions and answer choices..."
        />
        <div className="muted" style={{ marginTop: 10 }}>
          Survey results can be attached to PolicyMind consultation evidence
          packs and planning decision memos.
        </div>
      </Modal>

      {/* Town Hall */}
      <Modal
        open={openTownHall}
        onClose={() => setOpenTownHall(false)}
        title="Schedule Town Hall"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenTownHall(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Town Hall Scheduled",
                  msg: "Town hall scheduled and outreach workflow started.",
                });
                setOpenTownHall(false);
              }}
            >
              Schedule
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
            placeholder="e.g., Water Reliability & Outage Plan"
          />
          <Input label="Date / Time" placeholder="YYYY-MM-DD 18:00" />
          <Input label="Location" placeholder="City Hall • Main Auditorium" />
          <Select
            label="Format"
            value={"Hybrid"}
            onChange={() => {}}
            options={[
              { value: "In-Person", label: "In-Person" },
              { value: "Virtual", label: "Virtual" },
              { value: "Hybrid", label: "Hybrid" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Agenda Outline"
          rows={8}
          placeholder="Agenda, speakers, Q&A policy, and moderation rules..."
        />
      </Modal>

      {/* Moderation */}
      <Modal
        open={openModeration}
        onClose={() => setOpenModeration(false)}
        title="Moderation Queue"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <Button
              variant="secondary"
              onClick={() => setOpenModeration(false)}
            >
              Close
            </Button>
          </div>
        }
      >
        <div className="muted">
          Moderation decisions are logged with evidence and rationale. High-risk
          items can trigger escalation workflows to operations or legal review.
        </div>
        <Divider />
        <Table columns={moderationCols} rows={moderationQueue} />
      </Modal>

      {/* Thread detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Thread Detail — ${detail?.id || ""}`}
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
                  tone: "good",
                  title: "Official Reply",
                  msg: "Official reply drafted and routed for approvals.",
                })
              }
            >
              Draft Official Reply
            </Button>
          </div>
        }
      >
        {detail ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Card title="Summary" subtitle="What leaders want to see">
              <div>
                <b>{detail.title}</b>
              </div>
              <div className="muted">
                Category: {detail.category} • Visibility: {detail.visibility}
              </div>
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Badge tone={toneSent(detail.sentiment)}>
                  {detail.sentiment}
                </Badge>
                <Badge tone={detail.riskFlag === "escalate" ? "warn" : "good"}>
                  {detail.riskFlag}
                </Badge>
                <Badge tone="neutral">Updated: {detail.updated}</Badge>
              </div>
            </Card>

            <Card
              title="Response Draft"
              subtitle="Policy-safe comms with approvals"
            >
              <TextArea
                rows={10}
                defaultValue={
                  "Draft response:\n\nThank you for sharing your feedback. We understand the concern and are actively working with operations teams to address the issue.\n\nNext steps:\n- Validate incident reports and service logs\n- Provide timeline for remediation\n- Publish updates through official channels\n\nThis response requires approval: Dept Head + Legal (if related to claims or liability)."
                }
              />
              <Divider />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Approval Gate",
                      msg: "Approval gate requested: Dept Head + Legal.",
                    })
                  }
                >
                  Request Approval
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Publish Scheduled",
                      msg: "Scheduled publish after approvals and redaction checks.",
                    })
                  }
                >
                  Schedule Publish
                </Button>
                <Button
                  onClick={() =>
                    window.__toast?.({
                      tone: "good",
                      title: "Escalated",
                      msg: "Escalated thread to service case queue with SLA and owner assignment.",
                    })
                  }
                >
                  Escalate to Service Case
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
