// src/pages/EducationCenter.jsx
import React, { useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import Table from "../components/Table";
import LineChart from "../components/LineChart";
import Sparkline from "../components/Sparkline";
import {
  Badge,
  Button,
  Card,
  Divider,
  Input,
  Modal,
  Select,
  Tabs,
  TextArea,
  Stat,
} from "../ui";

function tone(t) {
  const v = String(t || "").toLowerCase();

  // "Positive / safe"
  if (
    v.includes("complete") ||
    v.includes("passed") ||
    v.includes("good") ||
    v.includes("cert") ||
    v.includes("available") ||
    v.includes("active") ||
    v === "beginner"
  )
    return "good";

  // "In progress / attention"
  if (
    v.includes("in_progress") ||
    v.includes("scheduled") ||
    v.includes("review") ||
    v.includes("intermediate") ||
    v.includes("advanced")
  )
    return "warn";

  // "Bad"
  if (v.includes("failed") || v.includes("blocked")) return "bad";

  return "neutral";
}

export default function EducationCenter({ data }) {
  const [tab, setTab] = useState("courses");
  const [openEnroll, setOpenEnroll] = useState(false);
  const [openPlaybook, setOpenPlaybook] = useState(false);
  const [openCert, setOpenCert] = useState(false);
  const [detail, setDetail] = useState(null);

  const edu = data?.educationCenter || {};
  const courses = edu.courses || [];
  const certifications = edu.certifications || [];
  const assignments = edu.assignments || [];
  // playbooks may exist in data; keep safe ref for future use
  const playbooks = edu.playbooks || [];

  const series = useMemo(() => {
    const trainees = [120, 130, 135, 140, 150, 158, 165, 171, 176, 180].map(
      (v, i) => ({ x: i, value: v })
    );
    const completions = [18, 20, 22, 25, 28, 30, 31, 33, 35, 36].map(
      (v, i) => ({ x: i, value: v })
    );
    const incidents = [7, 6, 7, 6, 5, 6, 4, 4, 3, 3].map((v, i) => ({
      x: i,
      value: v,
    }));
    return [
      { name: "Active Learners", data: trainees },
      { name: "Completions", data: completions },
      { name: "Incidents (training-linked)", data: incidents },
    ];
  }, []);

  const kpis = useMemo(() => {
    const inProg = assignments.filter((a) =>
      String(a.status || "")
        .toLowerCase()
        .includes("in_progress")
    ).length;
    const passed = assignments.filter((a) =>
      String(a.status || "")
        .toLowerCase()
        .includes("passed")
    ).length;
    const due = assignments.filter((a) =>
      String(a.due || "").includes("2026-01")
    ).length;

    return [
      { label: "Courses", value: String(courses.length || 16), delta: +2.0 },
      { label: "In Progress", value: String(inProg || 24), delta: +4.5 },
      { label: "Passed", value: String(passed || 18), delta: +3.1 },
      { label: "Due Soon", value: String(due || 9), delta: +1.2 },
    ];
  }, [courses, assignments]);

  const courseRows = useMemo(() => {
    const base = courses.length
      ? courses
      : Array.from({ length: 16 }).map((_, i) => ({
          id: `CRS-${100 + i}`,
          title:
            i % 6 === 0
              ? "Smart City AI Operator — Core Console"
              : i % 6 === 1
              ? "Permits & Licensing — Workflow and Approvals"
              : i % 6 === 2
              ? "InfraNet — Work Orders & Asset Operations"
              : i % 6 === 3
              ? "Wallet Pro — Benefits, Vouchers, Fraud Holds"
              : i % 6 === 4
              ? "PolicyMind — Evidence Packs & Consultation"
              : "Observability — Incidents, SIEM, Runbooks",
          audience:
            i % 3 === 0 ? "Operators" : i % 3 === 1 ? "Managers" : "Auditors",
          duration: i % 2 ? "2h 30m" : "1h 45m",
          level:
            i % 3 === 0
              ? "Beginner"
              : i % 3 === 1
              ? "Intermediate"
              : "Advanced",
          status: i % 4 === 0 ? "scheduled" : "available",
          updated: i % 2 ? "Today" : "This week",
        }));
    return base;
  }, [courses]);

  const courseCols = [
    { key: "id", label: "Course" },
    { key: "title", label: "Title" },
    { key: "audience", label: "Audience" },
    {
      key: "level",
      label: "Level",
      render: (r) => <Badge tone={tone(r.level)}>{r.level}</Badge>,
    },
    { key: "duration", label: "Duration" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={tone(r.status)}>{r.status}</Badge>,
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
            onClick={() => setDetail({ type: "course", ...r })}
          >
            Open
          </Button>
          <Button size="sm" onClick={() => setOpenEnroll(true)}>
            Enroll
          </Button>
        </div>
      ),
    },
  ];

  const assignRows = useMemo(() => {
    const base = assignments.length
      ? assignments
      : Array.from({ length: 18 }).map((_, i) => ({
          id: `ASN-${600 + i}`,
          user:
            i % 3 === 0
              ? "ops_user_12"
              : i % 3 === 1
              ? "permit_manager_04"
              : "auditor_02",
          course:
            i % 4 === 0
              ? "CRS-100"
              : i % 4 === 1
              ? "CRS-101"
              : i % 4 === 2
              ? "CRS-102"
              : "CRS-105",
          status:
            i % 5 === 0
              ? "failed"
              : i % 5 === 1
              ? "in_progress"
              : i % 5 === 2
              ? "passed"
              : "in_progress",
          score: i % 5 === 0 ? 61 : i % 5 === 1 ? 78 : 92,
          due: i % 2 ? "2026-01-08" : "2026-01-15",
          notes:
            "Training is tied to role permissions; completion unlocks certain ops actions.",
        }));
    return base;
  }, [assignments]);

  const assignCols = [
    { key: "id", label: "Assignment" },
    { key: "user", label: "User" },
    { key: "course", label: "Course" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={tone(r.status)}>{r.status}</Badge>,
    },
    {
      key: "score",
      label: "Score",
      render: (r) => <span className="mono">{r.score}%</span>,
    },
    { key: "due", label: "Due" },
    { key: "notes", label: "Notes" },
  ];

  const certRows = useMemo(() => {
    const base = certifications.length
      ? certifications
      : Array.from({ length: 10 }).map((_, i) => ({
          id: `CERT-${200 + i}`,
          name:
            i % 3 === 0
              ? "Smart City AI Operator"
              : i % 3 === 1
              ? "Governance & Audit"
              : "Domain Specialist",
          req: i % 2 ? "3 courses + exam" : "2 courses + simulation",
          status: "available",
          audience: i % 2 ? "Operators" : "Auditors",
        }));
    return base;
  }, [certifications]);

  const certCols = [
    { key: "id", label: "Cert" },
    { key: "name", label: "Name" },
    { key: "audience", label: "Audience" },
    { key: "req", label: "Requirements" },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={tone(r.status)}>{r.status}</Badge>,
    },
    {
      key: "__a",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setDetail({ type: "cert", ...r })}
          >
            Open
          </Button>
          <Button size="sm" onClick={() => setOpenCert(true)}>
            Schedule
          </Button>
        </div>
      ),
    },
  ];

  // Optional: show count of playbooks in UI text so it's not "unused"
  const playbookCount = playbooks.length || 3;

  return (
    <>
      <TopBar
        title="Education Center"
        subtitle="Operator training, governance readiness, role-based certifications, and playbooks for safe city operations"
        primaryLabel="Enroll"
        onPrimary={() => setOpenEnroll(true)}
        right={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => setOpenPlaybook(true)}>
              Playbooks ({playbookCount})
            </Button>
            <Button variant="secondary" onClick={() => setOpenCert(true)}>
              Certifications
            </Button>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Training KPIs"
          subtitle="Readiness and performance"
          right={
            <Sparkline
              data={[120, 130, 135, 140, 150, 158, 165, 171, 176, 180]}
            />
          }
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
            Smart City AI links training to permissions: risky actions can
            require certification completion or manager approval.
          </div>
        </Card>

        <Card
          title="Progress Trend"
          subtitle="Learners, completions, incident reduction"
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
                  title: "Training Report",
                  msg: "Generated training report: completion rates by team, audit readiness, and at-risk roles.",
                })
              }
            >
              Training Report
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                window.__toast?.({
                  tone: "warn",
                  title: "Assign Refreshers",
                  msg: "Assigned refresher training to roles involved in recent incidents (mock).",
                })
              }
            >
              Assign Refreshers
            </Button>
          </div>
        </Card>

        <Card
          title="Operational Playbooks"
          subtitle="Standardize response and compliance"
          right={<Badge tone="good">Gov-grade</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <b>Incident response:</b> runbook-driven steps with evidence
              packs.
            </div>
            <div>
              <b>Permit approvals:</b> policy gates + signature requirements.
            </div>
            <div>
              <b>Exports/FOIA:</b> redaction + retention enforcement with audit
              logs.
            </div>
          </div>
        </Card>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="cardHead">
          <div>
            <div className="cardTitle">Learning Console</div>
            <div className="cardSub">
              Courses, assignments, and certifications
            </div>
          </div>
          <div className="cardRight">
            <Tabs
              tabs={[
                { id: "courses", label: "Courses" },
                { id: "assignments", label: "Assignments" },
                { id: "certs", label: "Certifications" },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
        </div>

        <div className="cardBody">
          {tab === "courses" ? (
            <Table columns={courseCols} rows={courseRows} />
          ) : null}
          {tab === "assignments" ? (
            <Table columns={assignCols} rows={assignRows} />
          ) : null}
          {tab === "certs" ? (
            <Table columns={certCols} rows={certRows} />
          ) : null}
        </div>
      </div>

      {/* Enroll */}
      <Modal
        open={openEnroll}
        onClose={() => setOpenEnroll(false)}
        title="Enroll in Course"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenEnroll(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Enrolled",
                  msg: "Enrollment created (mock). Assignment + due date generated.",
                });
                setOpenEnroll(false);
              }}
            >
              Enroll
            </Button>
          </div>
        }
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Input label="User" placeholder="ops_user_12" />
          <Input label="Course ID" placeholder="CRS-100" />
          <Input label="Due Date" placeholder="2026-01-15" />
          <Select
            label="Mode"
            value={"Self-paced"}
            onChange={() => {}}
            options={[
              { value: "Self-paced", label: "Self-paced" },
              { value: "Instructor-led", label: "Instructor-led" },
              { value: "Simulation", label: "Simulation" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Notes"
          rows={6}
          placeholder="Any special requirements or approvals..."
        />
      </Modal>

      {/* Playbooks */}
      <Modal
        open={openPlaybook}
        onClose={() => setOpenPlaybook(false)}
        title="Playbooks"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => setOpenPlaybook(false)}>
              Close
            </Button>
          </div>
        }
      >
        <TextArea
          rows={16}
          defaultValue={
            "Playbook Examples:\n\n1) Outage Response (Utilities)\n- validate signal → open incident → notify citizens → create InfraNet work order → close with attestation\n\n2) High-Impact Permit\n- policy checks → approvals → inspections scheduling → decision + audit pack\n\n3) FOIA / Public Records Export\n- scope → retention check → redaction profile → export pack → audit ledger entry\n"
          }
        />
      </Modal>

      {/* Certifications */}
      <Modal
        open={openCert}
        onClose={() => setOpenCert(false)}
        title="Schedule Certification"
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Button variant="secondary" onClick={() => setOpenCert(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "good",
                  title: "Scheduled",
                  msg: "Certification scheduled (mock). Exam packet + evidence checklist created.",
                });
                setOpenCert(false);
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
          <Input label="User" placeholder="permit_manager_04" />
          <Input label="Certification ID" placeholder="CERT-200" />
          <Input label="Date" placeholder="2026-01-20" />
          <Select
            label="Format"
            value={"Exam"}
            onChange={() => {}}
            options={[
              { value: "Exam", label: "Exam" },
              { value: "Simulation", label: "Simulation" },
              { value: "Interview", label: "Interview" },
            ]}
          />
        </div>
        <Divider />
        <TextArea
          label="Notes"
          rows={6}
          placeholder="Approver, prerequisites, accommodations..."
        />
      </Modal>

      {/* Detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title="Detail"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => setDetail(null)}>
              Close
            </Button>
          </div>
        }
      >
        {detail ? (
          <TextArea
            rows={18}
            defaultValue={
              JSON.stringify(detail, null, 2) +
              "\n\nNotes:\n- Attach evidence of completion\n- Link to role permissions\n- Track audit readiness\n"
            }
          />
        ) : null}
      </Modal>
    </>
  );
}
