// src/mockData.js
// Smart City AI — realistic mock data for enterprise CU

export const tenant = {
  name: "City of Nueva Esperanza",
  slug: "nueva-esperanza",
  region: "Baja California",
  timezone: "America/Tijuana",
  environment: "Production",
  complianceMode: "GovCloud",
  dataResidency: "MX",
};

export const user = {
  name: "Operations Director",
  role: "City Ops Admin",
  dept: "Mayor’s Office - City Operations",
  lastLogin: "2025-12-28 15:41",
};

export const kpis = [
  {
    id: "kpi-1",
    label: "Open Service Cases",
    value: 1284,
    delta: -4.2,
    spark: [42, 44, 40, 38, 35, 34, 33, 31, 29, 28],
  },
  {
    id: "kpi-2",
    label: "Permits In Review",
    value: 312,
    delta: +1.8,
    spark: [8, 9, 10, 9, 11, 12, 11, 12, 12, 13],
  },
  {
    id: "kpi-3",
    label: "Work Orders (Active)",
    value: 487,
    delta: +3.4,
    spark: [14, 13, 16, 18, 17, 19, 20, 21, 23, 24],
  },
  {
    id: "kpi-4",
    label: "Utility Outages",
    value: 6,
    delta: -25.0,
    spark: [9, 8, 7, 7, 6, 6, 7, 6, 6, 6],
  },
  {
    id: "kpi-5",
    label: "Payments Today",
    value: "$392,410",
    delta: +9.6,
    spark: [12, 14, 13, 18, 22, 24, 21, 25, 29, 31],
  },
  {
    id: "kpi-6",
    label: "Compliance Exceptions",
    value: 14,
    delta: -12.5,
    spark: [22, 21, 20, 18, 17, 16, 15, 15, 14, 14],
  },
];

export const liveStatus = {
  servicesHealthy: 61,
  servicesDegraded: 2,
  incidentsOpen: 3,
  eventBusLagMs: 82,
  auditLedgerWriteOk: true,
  cdcBacklog: 1143,
  searchIndexLagSec: 37,
};

export const alerts = [
  {
    id: "al-1",
    severity: "high",
    title: "Water pressure anomaly detected",
    desc: "Sector 7 shows 3σ deviation in pressure. Possible leak.",
    time: "15:36",
    domain: "Utilities",
    action: "Create Work Order",
  },
  {
    id: "al-2",
    severity: "medium",
    title: "Traffic signal outage",
    desc: "Intersection: 5th & Main. Controller not responding.",
    time: "14:58",
    domain: "Mobility",
    action: "Dispatch Crew",
  },
  {
    id: "al-3",
    severity: "low",
    title: "FOIA export queued",
    desc: "Case FOIA-2025-1182 ready for review & redaction.",
    time: "13:12",
    domain: "Compliance",
    action: "Open Evidence Pack",
  },
];

export const queues = {
  serviceCases: [
    {
      id: "SC-20812",
      type: "Pothole",
      status: "triage",
      sla: "4h",
      area: "Zona Centro",
      priority: "P2",
      updated: "15:29",
    },
    {
      id: "SC-20809",
      type: "Streetlight Out",
      status: "assigned",
      sla: "18h",
      area: "Sector 4",
      priority: "P3",
      updated: "15:14",
    },
    {
      id: "SC-20788",
      type: "Trash Missed",
      status: "in_progress",
      sla: "12h",
      area: "Sector 2",
      priority: "P3",
      updated: "14:51",
    },
    {
      id: "SC-20761",
      type: "Noise Complaint",
      status: "review",
      sla: "24h",
      area: "Zona Norte",
      priority: "P4",
      updated: "14:22",
    },
  ],
  permitApprovals: [
    {
      id: "PRM-9102",
      type: "Business License",
      status: "review",
      sla: "2d",
      applicant: "Casa Verde Café",
      updated: "15:07",
    },
    {
      id: "PRM-9088",
      type: "Construction Permit",
      status: "inspection",
      sla: "5d",
      applicant: "UrbanBuild S.A.",
      updated: "14:33",
    },
    {
      id: "PRM-9051",
      type: "Event Permit",
      status: "finance_hold",
      sla: "1d",
      applicant: "Festival Org",
      updated: "13:54",
    },
  ],
  workOrders: [
    {
      id: "WO-77119",
      asset: "Water Main",
      status: "dispatched",
      crew: "Crew 12",
      eta: "45m",
      area: "Sector 7",
      updated: "15:35",
    },
    {
      id: "WO-77104",
      asset: "Traffic Signal",
      status: "queued",
      crew: "Crew 4",
      eta: "2h",
      area: "Centro",
      updated: "15:01",
    },
    {
      id: "WO-77088",
      asset: "Streetlight",
      status: "in_progress",
      crew: "Crew 9",
      eta: "1h",
      area: "Sector 4",
      updated: "14:26",
    },
  ],
};

export const finance = {
  collectionsToday: [
    {
      id: "TX-44122",
      type: "Utility Bill",
      amount: 82.5,
      payer: "Citizen Wallet • 3812",
      status: "settled",
      time: "15:22",
    },
    {
      id: "TX-44119",
      type: "Parking Session",
      amount: 5.0,
      payer: "Citizen Wallet • 1290",
      status: "settled",
      time: "15:10",
    },
    {
      id: "TX-44102",
      type: "Permit Fee",
      amount: 220.0,
      payer: "Merchant • Casa Verde Café",
      status: "pending",
      time: "14:18",
    },
  ],
  procurement: [
    {
      id: "PO-8821",
      vendor: "SignalTech Ltd.",
      amount: 145000,
      status: "approval",
      program: "Mobility Modernization",
      updated: "15:05",
    },
    {
      id: "PO-8813",
      vendor: "AquaSafe",
      amount: 89000,
      status: "invoicing",
      program: "Leak Reduction",
      updated: "14:37",
    },
  ],
  grants: [
    {
      id: "GR-2025-41",
      program: "Small Biz Relief",
      status: "disbursing",
      recipients: 122,
      amount: 61000,
      updated: "14:59",
    },
    {
      id: "GR-2025-38",
      program: "Energy Efficiency",
      status: "review",
      recipients: 44,
      amount: 22500,
      updated: "13:26",
    },
  ],
};

export const planning = {
  scenarios: [
    {
      id: "SCN-102",
      name: "Transit Priority Lanes Phase 1",
      impact: "High",
      cost: "$6.2M",
      status: "simulating",
    },
    {
      id: "SCN-097",
      name: "Downtown Parking Pricing Update",
      impact: "Medium",
      cost: "$0.4M",
      status: "ready",
    },
    {
      id: "SCN-091",
      name: "Water Pipe Replacement (Sector 7)",
      impact: "High",
      cost: "$2.1M",
      status: "evidence_pack",
    },
  ],
  cityKpis: [
    { label: "Average Response Time", value: "5h 12m" },
    { label: "Permit Cycle Time", value: "6.4 days" },
    { label: "Leak Loss Rate", value: "14.7%" },
    { label: "Traffic Delay Index", value: "1.22" },
  ],
};

export const policy = {
  drafts: [
    {
      id: "POL-318",
      title: "Curb Management Ordinance Update",
      stage: "public_consultation",
      updated: "2025-12-21",
    },
    {
      id: "POL-312",
      title: "Water Conservation Tiered Tariffs",
      stage: "impact_analysis",
      updated: "2025-12-18",
    },
    {
      id: "POL-301",
      title: "Micromobility Safety Standards",
      stage: "legal_review",
      updated: "2025-12-05",
    },
  ],
  consultations: [
    {
      id: "CONS-88",
      topic: "Downtown Streetscape",
      responses: 2841,
      sentiment: "mostly_positive",
    },
    {
      id: "CONS-83",
      topic: "Nighttime Noise Enforcement",
      responses: 1192,
      sentiment: "mixed",
    },
  ],
};

export const community = {
  townHalls: [
    {
      id: "TH-55",
      title: "Transport + Parking Update",
      date: "2026-01-08",
      attendees: 412,
    },
    {
      id: "TH-54",
      title: "Water Reliability & Outages",
      date: "2026-01-15",
      attendees: 281,
    },
  ],
  petitions: [
    { id: "PT-901", title: "Fix Main Ave Potholes", signatures: 988 },
    { id: "PT-887", title: "Add Bike Lanes (Sector 3)", signatures: 602 },
  ],
  surveys: [
    {
      id: "SV-244",
      title: "Waste Pickup Satisfaction",
      responses: 4382,
      score: 4.1,
    },
    { id: "SV-239", title: "Permit Experience", responses: 1188, score: 3.6 },
  ],
};

export const dataOps = {
  pipelines: [
    {
      id: "PL-112",
      name: "Utility AMI Meter Reads CDC",
      status: "running",
      lag: "37s",
      last: "15:36",
    },
    {
      id: "PL-109",
      name: "Permits Case Events → Event Lake",
      status: "running",
      lag: "12s",
      last: "15:35",
    },
    {
      id: "PL-104",
      name: "Traffic Events → Search Index",
      status: "degraded",
      lag: "2m",
      last: "15:33",
    },
  ],
  datasets: [
    {
      id: "DS-21",
      name: "311 Service Requests",
      sensitivity: "PII",
      residency: "MX",
      access: "policy",
    },
    {
      id: "DS-17",
      name: "Utility Meter Reads",
      sensitivity: "PII",
      residency: "MX",
      access: "restricted",
    },
    {
      id: "DS-11",
      name: "OpenData: Road Closures",
      sensitivity: "public",
      residency: "MX",
      access: "open",
    },
  ],
  graphEntities: [
    { type: "Citizen", count: 812441 },
    { type: "Address", count: 302118 },
    { type: "Parcel", count: 182930 },
    { type: "Vendor", count: 3140 },
    { type: "Asset", count: 91422 },
  ],
};

export const ops = {
  incidents: [
    {
      id: "INC-441",
      title: "Traffic Signal Outage - 5th & Main",
      status: "open",
      sev: "P1",
      owner: "Mobility Ops",
      updated: "15:01",
    },
    {
      id: "INC-438",
      title: "Search Index Lag",
      status: "mitigating",
      sev: "P2",
      owner: "Data Platform",
      updated: "15:20",
    },
    {
      id: "INC-433",
      title: "Water Pressure Anomaly",
      status: "open",
      sev: "P1",
      owner: "Utilities Ops",
      updated: "15:36",
    },
  ],
  audit: [
    {
      id: "AUD-90112",
      action: "Permit Approved",
      actor: "inspector_14",
      object: "PRM-9088",
      time: "15:12",
    },
    {
      id: "AUD-90103",
      action: "Work Order Dispatched",
      actor: "ops_2",
      object: "WO-77119",
      time: "15:35",
    },
    {
      id: "AUD-90094",
      action: "Benefit Disbursed",
      actor: "finance_7",
      object: "GR-2025-41",
      time: "14:58",
    },
  ],
};
