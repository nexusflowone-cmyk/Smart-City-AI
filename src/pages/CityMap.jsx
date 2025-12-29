// src/pages/CityMap.jsx
import React, { useMemo, useRef, useState } from "react";
import TopBar from "../components/TopBar";
import Table from "../components/Table";
import Sparkline from "../components/Sparkline";
import LineChart from "../components/LineChart";
import {
  Badge,
  Button,
  Card,
  Divider,
  Input,
  Modal,
  Select,
  Stat,
  Tabs,
} from "../ui";

/**
 * SMART CITY AI — CITY ATLAS MAP (Large City, GIS-style)
 * - Looks like a real metropolitan map: CBD grid + residential grids + ring roads + radials + river + parks
 * - Interactions: pan (drag), zoom (wheel/pinch), rotate (slider/buttons)
 * - Data overlays: neighborhood polygons (choropleth) + hotspot pins + neighborhood detail modal
 *
 * Expects (recommended) mockData shape:
 * data.cityMap.neighborhoods: [
 *  {
 *    id, name, shortLabel,
 *    polygon: [[x,y],...], // in the same coordinate space as the SVG (0..W, 0..H)
 *    crimeIndex (0-100), medianHomePrice, propertyTaxRate (0-1),
 *    permitBacklog, utilityOutageMins30d, openCases, workOrdersOpen,
 *    avgResponseMins, medianRent, vacancyRate (0-1),
 *    equityNeedIndex (0-1),
 *    history?: { housing:[0..1], crime:[0..1], permits:[0..1] }
 *  }
 * ]
 *
 * If neighborhoods are missing polygons, we will generate a default neighborhood grid that still looks good.
 */

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function fmtMoney(n) {
  const v = Number(n || 0);
  if (!Number.isFinite(v) || v <= 0) return "—";
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `$${Math.round(v).toLocaleString()}`;
  return `$${v.toFixed(0)}`;
}
function fmtNum(n) {
  const v = Number(n || 0);
  if (!Number.isFinite(v)) return "—";
  return v.toLocaleString();
}
function fmtPct01(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "—";
  return `${(v * 100).toFixed(1)}%`;
}
function toneByRisk01(v01) {
  const v = Number(v01 || 0);
  if (v >= 0.72) return "bad";
  if (v >= 0.45) return "warn";
  return "good";
}
function centroid(poly) {
  if (!poly || poly.length < 3) return { x: 0, y: 0 };
  let x = 0,
    y = 0;
  for (const p of poly) {
    x += p[0];
    y += p[1];
  }
  return { x: x / poly.length, y: y / poly.length };
}

function normalizeMetric(mode, n) {
  if (!n) return 0;
  if (mode === "crime") return clamp(Number(n.crimeIndex || 0) / 100, 0, 1);
  if (mode === "housing") {
    const p = Number(n.medianHomePrice || 0);
    return clamp((p - 180000) / (950000 - 180000), 0, 1);
  }
  if (mode === "tax") return clamp(Number(n.propertyTaxRate || 0) / 0.04, 0, 1);
  if (mode === "permits")
    return clamp(Number(n.permitBacklog || 0) / 320, 0, 1);
  if (mode === "utilities")
    return clamp(Number(n.utilityOutageMins30d || 0) / 900, 0, 1);
  if (mode === "equity") return clamp(Number(n.equityNeedIndex || 0), 0, 1);
  return 0;
}

function fillByMode(mode, v01) {
  const v = clamp(Number(v01 || 0), 0, 1);
  const a = 0.1 + v * 0.28;
  if (mode === "crime") return `rgba(180,35,24,${a})`;
  if (mode === "housing") return `rgba(15,118,110,${a})`;
  if (mode === "tax") return `rgba(11,58,91,${a})`;
  if (mode === "permits") return `rgba(181,71,8,${a})`;
  if (mode === "utilities") return `rgba(99,102,241,${0.08 + v * 0.2})`;
  if (mode === "equity") return `rgba(2,132,199,${0.1 + v * 0.24})`;
  return `rgba(2,132,199,${a})`;
}

function hotspotColor(type) {
  if (type === "crime") return "rgba(180,35,24,0.92)";
  if (type === "permits") return "rgba(181,71,8,0.92)";
  if (type === "utilities") return "rgba(99,102,241,0.90)";
  if (type === "tax") return "rgba(11,58,91,0.92)";
  if (type === "housing") return "rgba(15,118,110,0.92)";
  return "rgba(2,132,199,0.92)";
}
function hotspotGlyph(type) {
  if (type === "crime") return "⚠";
  if (type === "permits") return "⏳";
  if (type === "utilities") return "⛭";
  if (type === "housing") return "🏠";
  if (type === "tax") return "🏛";
  return "●";
}

/** Build a “large city” basemap */
function generateCityBasemap({ W = 2400, H = 1600 }) {
  // Core geometry anchors
  const cx = 1100;
  const cy = 820;

  // River spline points (big sweeping river)
  const river = [
    [0, 650],
    [380, 690],
    [820, 760],
    [1220, 840],
    [1700, 920],
    [2400, 980],
  ];

  // Parks
  const parks = [
    { x: 260, y: 260, w: 360, h: 280, name: "North Park" },
    { x: 1520, y: 980, w: 430, h: 320, name: "Civic Green" },
    { x: 1740, y: 420, w: 320, h: 240, name: "Riverwalk Park" },
  ];

  // Ring roads (two loops)
  const rings = [
    { cx, cy, r: 520 },
    { cx, cy, r: 820 },
  ];

  // Radials (arterials)
  const radials = [];
  for (let a = 0; a < 360; a += 25) {
    const rad = (a * Math.PI) / 180;
    radials.push({
      x1: cx,
      y1: cy,
      x2: cx + Math.cos(rad) * 1400,
      y2: cy + Math.sin(rad) * 1200,
    });
  }

  // CBD grid (dense)
  const cbdLines = [];
  for (let x = 760; x <= 1440; x += 70)
    cbdLines.push({ x1: x, y1: 460, x2: x, y2: 1210, kind: "cbd" });
  for (let y = 460; y <= 1210; y += 70)
    cbdLines.push({ x1: 760, y1: y, x2: 1440, y2: y, kind: "cbd" });

  // Residential grids (lighter, broader)
  const resLines = [];
  // west
  for (let x = 120; x <= 700; x += 120)
    resLines.push({ x1: x, y1: 360, x2: x, y2: 1280, kind: "res" });
  for (let y = 360; y <= 1280; y += 120)
    resLines.push({ x1: 120, y1: y, x2: 700, y2: y, kind: "res" });
  // east
  for (let x = 1520; x <= 2260; x += 120)
    resLines.push({ x1: x, y1: 300, x2: x, y2: 1340, kind: "res" });
  for (let y = 300; y <= 1340; y += 120)
    resLines.push({ x1: 1520, y1: y, x2: 2260, y2: y, kind: "res" });

  // Industrial corridor (parallel lines near river)
  const industrial = [];
  for (let i = 0; i < 7; i++) {
    industrial.push({
      x1: 200,
      y1: 1030 + i * 18,
      x2: 2300,
      y2: 1160 + i * 10,
    });
  }

  // Transit spine (like a metro line)
  const transit = [
    [280, 1260],
    [520, 1120],
    [780, 980],
    [1020, 860],
    [1320, 720],
    [1600, 620],
    [1940, 540],
    [2260, 480],
  ];

  // Landmarks
  const landmarks = [
    { x: cx, y: cy, label: "CBD" },
    { x: 560, y: 520, label: "West District" },
    { x: 1880, y: 520, label: "East District" },
    { x: 1840, y: 1080, label: "Civic Campus" },
  ];

  return {
    W,
    H,
    cx,
    cy,
    river,
    parks,
    rings,
    radials,
    cbdLines,
    resLines,
    industrial,
    transit,
    landmarks,
  };
}

/** If user doesn’t provide polygons, generate a believable district grid */
function generateDefaultNeighborhoods({ W, H }) {
  const blocks = [];
  const cols = 6;
  const rows = 4;

  const marginX = 170;
  const marginY = 210;
  const innerW = W - marginX * 2;
  const innerH = H - marginY * 2;

  const cellW = innerW / cols;
  const cellH = innerH / rows;

  let id = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = marginX + c * cellW;
      const y0 = marginY + r * cellH;
      const x1 = x0 + cellW;
      const y1 = y0 + cellH;

      // soften corners
      const pad = 18;
      const poly = [
        [x0 + pad, y0 + pad],
        [x1 - pad, y0 + pad],
        [x1 - pad, y1 - pad],
        [x0 + pad, y1 - pad],
      ];

      // synthetic metrics (looks realistic)
      const crime = Math.round(
        25 + (Math.abs(2.2 - c) + Math.abs(1.2 - r)) * 10 + (c % 2) * 6
      );
      const price = Math.round(260000 + c * 80000 + r * 45000);
      const tax = Number((0.008 + c * 0.003 + r * 0.001).toFixed(4));
      const backlog = Math.round(50 + r * 35 + c * 20);
      const outage = Math.round(120 + r * 90 + (cols - c) * 40);
      const equity = clamp(0.22 + r * 0.14 + (cols - c) * 0.05, 0, 1);

      blocks.push({
        id: `N-${id++}`,
        name: `District ${String.fromCharCode(65 + r)}-${c + 1}`,
        shortLabel: `D${String.fromCharCode(65 + r)}${c + 1}`,
        polygon: poly,
        crimeIndex: clamp(crime, 5, 98),
        medianHomePrice: price,
        medianRent: Math.round(price / 170),
        vacancyRate: clamp(0.05 + r * 0.02 - c * 0.005, 0.02, 0.14),
        propertyTaxRate: clamp(tax, 0.006, 0.034),
        permitBacklog: backlog,
        utilityOutageMins30d: outage,
        openCases: Math.round(crime * 14 + r * 60),
        workOrdersOpen: Math.round(24 + r * 18 + c * 10),
        avgResponseMins: Math.round(12 + r * 4 + Math.abs(2 - c) * 2),
        equityNeedIndex: equity,
      });
    }
  }
  return blocks;
}

/** Hotspots derived from neighborhood metrics */
function generateHotspots(neighborhoods) {
  const hs = [];
  for (const n of neighborhoods) {
    const c = centroid(n.polygon || []);
    if (!c.x && !c.y) continue;

    const crime01 = clamp(Number(n.crimeIndex || 0) / 100, 0, 1);
    const permits01 = clamp(Number(n.permitBacklog || 0) / 320, 0, 1);
    const outage01 = clamp(Number(n.utilityOutageMins30d || 0) / 900, 0, 1);

    if (crime01 > 0.62) {
      hs.push({
        id: `HS-CR-${n.id}`,
        type: "crime",
        x: c.x,
        y: c.y,
        severity01: crime01,
        label: "High Crime Cluster",
        details: `Crime ${fmtNum(n.crimeIndex)}/100 • Open cases ${fmtNum(
          n.openCases
        )}`,
        neighborhoodId: n.id,
      });
    }
    if (permits01 > 0.55) {
      hs.push({
        id: `HS-PR-${n.id}`,
        type: "permits",
        x: c.x + 26,
        y: c.y - 18,
        severity01: permits01,
        label: "Permit Surge",
        details: `Backlog ${fmtNum(n.permitBacklog)} • Work orders ${fmtNum(
          n.workOrdersOpen
        )}`,
        neighborhoodId: n.id,
      });
    }
    if (outage01 > 0.55) {
      hs.push({
        id: `HS-UT-${n.id}`,
        type: "utilities",
        x: c.x - 26,
        y: c.y + 22,
        severity01: outage01,
        label: "Outage Risk",
        details: `Outage minutes (30d) ${fmtNum(n.utilityOutageMins30d)}`,
        neighborhoodId: n.id,
      });
    }
  }
  hs.sort((a, b) => Number(b.severity01) - Number(a.severity01));
  return hs;
}

function pathFromPoints(points) {
  if (!points || !points.length) return "";
  return points
    .map(
      (p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`
    )
    .join(" ");
}

export default function CityMap({ data }) {
  const base = useMemo(() => generateCityBasemap({ W: 2400, H: 1600 }), []);
  const neighborhoods = useMemo(() => {
    const provided = data?.cityMap?.neighborhoods || [];
    const usable = provided.filter(
      (n) => Array.isArray(n.polygon) && n.polygon.length >= 3
    );
    if (usable.length >= 6) return provided;
    // If they didn’t provide polygons (or too few), generate a good-looking default set.
    return generateDefaultNeighborhoods({ W: base.W, H: base.H });
  }, [data, base.W, base.H]);

  const hotspots = useMemo(() => {
    const provided = data?.cityMap?.hotspots || [];
    if (provided && provided.length) return provided;
    return generateHotspots(neighborhoods);
  }, [data, neighborhoods]);

  // Interaction state
  const [mode, setMode] = useState("crime");
  const [zoom, setZoom] = useState(1.0);
  const [rot, setRot] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // UI state
  const [tab, setTab] = useState("hotspots");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);

  const wrapRef = useRef(null);
  const dragRef = useRef({ dragging: false, sx: 0, sy: 0, px: 0, py: 0 });

  const filteredNeighborhoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return neighborhoods;
    return neighborhoods.filter((n) =>
      String(n.name || "")
        .toLowerCase()
        .includes(q)
    );
  }, [neighborhoods, query]);

  const topHotspots = useMemo(() => hotspots.slice(0, 12), [hotspots]);

  // Transform: center -> pan -> rotate -> zoom -> uncenter
  const mapTransform = useMemo(() => {
    const cx = base.W / 2;
    const cy = base.H / 2;
    return `translate(${cx} ${cy}) translate(${pan.x} ${
      pan.y
    }) rotate(${rot}) scale(${zoom}) translate(${-cx} ${-cy})`;
  }, [base.W, base.H, pan.x, pan.y, rot, zoom]);

  // Wheel zoom
  const onWheel = (e) => {
    e.preventDefault();
    const isPinch = e.ctrlKey;
    const delta = e.deltaY;
    const factor = isPinch ? (delta < 0 ? 1.12 : 0.9) : delta < 0 ? 1.08 : 0.92;
    setZoom((z) => clamp(z * factor, 0.55, 4.25));
  };

  // Pan drag
  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const p = dragRef.current;
    p.dragging = true;
    p.sx = e.clientX;
    p.sy = e.clientY;
    p.px = pan.x;
    p.py = pan.y;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const p = dragRef.current;
    if (!p.dragging) return;
    setPan({ x: p.px + (e.clientX - p.sx), y: p.py + (e.clientY - p.sy) });
  };
  const onPointerUp = (e) => {
    dragRef.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {}
  };

  // KPIs for header cards
  const kpis = useMemo(() => {
    const avgCrime =
      neighborhoods.reduce((a, b) => a + Number(b.crimeIndex || 0), 0) /
      (neighborhoods.length || 1);
    const backlog = neighborhoods.reduce(
      (a, b) => a + Number(b.permitBacklog || 0),
      0
    );
    const outage = neighborhoods.reduce(
      (a, b) => a + Number(b.utilityOutageMins30d || 0),
      0
    );
    return [
      {
        label: "Avg Crime Index",
        value: `${avgCrime.toFixed(1)}/100`,
        delta: -0.6,
      },
      { label: "Permit Backlog", value: fmtNum(backlog), delta: +1.1 },
      { label: "Outage Minutes (30d)", value: fmtNum(outage), delta: -0.9 },
    ];
  }, [neighborhoods]);

  // Detail chart
  const series = useMemo(() => {
    const n = selected || neighborhoods[0];
    const baseHist = n?.history || {
      housing: [0.44, 0.46, 0.47, 0.46, 0.48, 0.5, 0.51, 0.52, 0.51, 0.53],
      crime: [0.62, 0.61, 0.6, 0.6, 0.59, 0.58, 0.57, 0.56, 0.56, 0.55],
      permits: [0.5, 0.52, 0.51, 0.5, 0.49, 0.47, 0.46, 0.45, 0.44, 0.43],
    };
    const toPts = (arr) =>
      (arr || []).map((v, i) => ({ x: i, value: Number(v) * 100 }));
    return [
      { name: "Housing Pressure", data: toPts(baseHist.housing) },
      { name: "Crime Pressure", data: toPts(baseHist.crime) },
      { name: "Permit Backlog", data: toPts(baseHist.permits) },
    ];
  }, [selected, neighborhoods]);

  // Table columns
  const cols = useMemo(
    () => [
      { key: "name", label: "Neighborhood" },
      {
        key: "crimeIndex",
        label: "Crime",
        render: (r) => (
          <Badge tone={toneByRisk01((r.crimeIndex || 0) / 100)}>
            {fmtNum(r.crimeIndex)}/100
          </Badge>
        ),
      },
      {
        key: "medianHomePrice",
        label: "Home Price",
        render: (r) => (
          <span className="mono">{fmtMoney(r.medianHomePrice)}</span>
        ),
      },
      {
        key: "propertyTaxRate",
        label: "Tax",
        render: (r) => (
          <span className="mono">{fmtPct01(r.propertyTaxRate)}</span>
        ),
      },
      {
        key: "permitBacklog",
        label: "Permits",
        render: (r) => <span className="mono">{fmtNum(r.permitBacklog)}</span>,
      },
      {
        key: "utilityOutageMins30d",
        label: "Outage",
        render: (r) => (
          <span className="mono">{fmtNum(r.utilityOutageMins30d)}m</span>
        ),
      },
      {
        key: "__a",
        label: "Actions",
        render: (r) => (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setSelected(r);
                setOpenDetail(true);
              }}
            >
              Open
            </Button>
            <Button
              size="sm"
              onClick={() => {
                const c = centroid(r.polygon || []);
                const dx = (base.W / 2 - c.x) * zoom;
                const dy = (base.H / 2 - c.y) * zoom;
                setPan({
                  x: clamp(dx, -1600, 1600),
                  y: clamp(dy, -1200, 1200),
                });
                window.__toast?.({
                  tone: "good",
                  title: "Focused",
                  msg: `Focused map on ${r.name}.`,
                });
              }}
            >
              Focus
            </Button>
          </div>
        ),
      },
    ],
    [base.W, base.H, zoom]
  );

  // Overlay selector options
  const overlayOptions = [
    { value: "crime", label: "Crime Risk" },
    { value: "housing", label: "Housing Prices" },
    { value: "tax", label: "Property Taxes" },
    { value: "permits", label: "Permit Backlog" },
    { value: "utilities", label: "Utilities Outages" },
    { value: "equity", label: "Equity Need Index" },
  ];

  return (
    <>
      <TopBar
        title="City Atlas Map"
        subtitle="Large-city basemap with neighborhoods, risk overlays, and clickable intelligence (pan • zoom • rotate)"
        primaryLabel="Reset View"
        onPrimary={() => {
          setZoom(1.0);
          setRot(0);
          setPan({ x: 0, y: 0 });
          window.__toast?.({
            tone: "good",
            title: "Reset",
            msg: "Map view reset.",
          });
        }}
        right={
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "end",
            }}
          >
            <Select
              label="Overlay"
              value={mode}
              onChange={(v) => setMode(v)}
              options={overlayOptions}
            />
            <Button
              variant="secondary"
              onClick={() => setZoom((z) => clamp(z * 1.15, 0.55, 4.25))}
            >
              Zoom +
            </Button>
            <Button
              variant="secondary"
              onClick={() => setZoom((z) => clamp(z * 0.87, 0.55, 4.25))}
            >
              Zoom −
            </Button>
            <Button
              variant="secondary"
              onClick={() => setRot((r) => clamp(r - 15, -180, 180))}
            >
              Rotate −15°
            </Button>
            <Button
              variant="secondary"
              onClick={() => setRot((r) => clamp(r + 15, -180, 180))}
            >
              Rotate +15°
            </Button>
          </div>
        }
      />

      <div className="grid grid-3">
        <Card
          title="Operational Snapshot"
          subtitle="Citywide pressures (realistic mock signals)"
          right={<Sparkline data={[72, 74, 73, 75, 76, 78, 77, 79, 80, 81]} />}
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
            Use overlays to brief leadership and prioritize: enforcement, crews,
            funding, outreach.
          </div>
        </Card>

        <Card
          title="Map Controls"
          subtitle="How to navigate"
          right={<Badge tone="neutral">{zoom.toFixed(2)}×</Badge>}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="muted">
              <b>Pan:</b> drag the map
            </div>
            <div className="muted">
              <b>Zoom:</b> mouse wheel / trackpad pinch
            </div>
            <div className="muted">
              <b>Rotate:</b> slider or buttons
            </div>
          </div>
          <Divider />
          <div className="muted">
            Rotation: <b>{rot}°</b>
          </div>
          <input
            type="range"
            min={-180}
            max={180}
            step={1}
            value={rot}
            onChange={(e) => setRot(Number(e.target.value))}
            style={{ width: "100%", marginTop: 8 }}
          />
        </Card>

        <Card
          title="Detected Hotspots"
          subtitle="High-crime clusters, permit surges, outage risk"
          right={
            <Badge tone={hotspots.length ? "warn" : "neutral"}>
              {fmtNum(hotspots.length)} pins
            </Badge>
          }
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxHeight: 220,
              overflow: "auto",
            }}
          >
            {topHotspots.length ? (
              topHotspots.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className="cmdItem"
                  onClick={() => {
                    const dx = (base.W / 2 - h.x) * zoom;
                    const dy = (base.H / 2 - h.y) * zoom;
                    setPan({
                      x: clamp(dx, -1600, 1600),
                      y: clamp(dy, -1200, 1200),
                    });
                    const n = neighborhoods.find(
                      (n) => n.id === h.neighborhoodId
                    );
                    if (n) {
                      setSelected(n);
                      setOpenDetail(true);
                    }
                    window.__toast?.({
                      tone: "warn",
                      title: "Hotspot",
                      msg: `${h.label} — ${h.details}`,
                    });
                  }}
                  style={{ textAlign: "left" }}
                >
                  <div
                    className="cmdTitle"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <span>
                      {hotspotGlyph(h.type)} {h.label}
                    </span>
                    <Badge tone={toneByRisk01(h.severity01)}>
                      {Math.round(h.severity01 * 100)}%
                    </Badge>
                  </div>
                  <div className="cmdDesc">{h.details}</div>
                </button>
              ))
            ) : (
              <div className="muted">
                No hotspots detected yet (increase metrics in mockData to see
                pins).
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        {/* MAP PANEL */}
        <div className="card">
          <div className="cardHead">
            <div>
              <div className="cardTitle">Metropolitan Basemap</div>
              <div className="cardSub">
                CBD grid + districts + ring roads + transit spine + river +
                parks. Click neighborhoods to open intelligence.
              </div>
            </div>
            <div
              className="cardRight"
              style={{
                display: "flex",
                gap: 10,
                alignItems: "end",
                flexWrap: "wrap",
              }}
            >
              <Input
                label="Search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a neighborhood…"
              />
              <Button
                variant="secondary"
                onClick={() => {
                  const first = filteredNeighborhoods[0];
                  if (!first) return;
                  setSelected(first);
                  setOpenDetail(true);
                }}
              >
                Open Match
              </Button>
            </div>
          </div>

          <div className="cardBody">
            <div
              ref={wrapRef}
              onWheel={onWheel}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              style={{
                height: 620,
                border: "1px solid var(--line)",
                borderRadius: 16,
                overflow: "hidden",
                background: "#fff",
                position: "relative",
                userSelect: "none",
                touchAction: "none",
                cursor: dragRef.current.dragging ? "grabbing" : "grab",
              }}
            >
              {/* Legend */}
              <div
                style={{
                  position: "absolute",
                  left: 12,
                  top: 12,
                  zIndex: 10,
                  width: 320,
                  border: "1px solid var(--line)",
                  borderRadius: 16,
                  background: "rgba(255,255,255,0.94)",
                  boxShadow: "var(--shadow2)",
                  padding: 10,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <b>
                    Overlay:{" "}
                    {overlayOptions.find((o) => o.value === mode)?.label ||
                      mode}
                  </b>
                  <Badge tone="neutral">Scroll to zoom</Badge>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 10,
                    alignItems: "center",
                  }}
                >
                  <span className="muted">Low</span>
                  <div
                    style={{
                      flex: 1,
                      height: 10,
                      borderRadius: 999,
                      background: fillByMode(mode, 0.92),
                    }}
                  />
                  <span className="muted">High</span>
                </div>
                <Divider />
                <div className="muted">
                  Pins: ⚠ crime • ⏳ permits • ⛭ outages
                </div>
              </div>

              {/* Hover card */}
              {hovered ? (
                <div
                  style={{
                    position: "absolute",
                    right: 12,
                    bottom: 12,
                    zIndex: 10,
                    width: 420,
                    border: "1px solid var(--line)",
                    borderRadius: 16,
                    background: "rgba(255,255,255,0.94)",
                    boxShadow: "var(--shadow2)",
                    padding: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <b>{hovered.name}</b>
                    <Badge tone={toneByRisk01((hovered.crimeIndex || 0) / 100)}>
                      Crime {fmtNum(hovered.crimeIndex)}/100
                    </Badge>
                  </div>
                  <div className="muted" style={{ marginTop: 6 }}>
                    Home {fmtMoney(hovered.medianHomePrice)} • Tax{" "}
                    {fmtPct01(hovered.propertyTaxRate)} • Permits{" "}
                    {fmtNum(hovered.permitBacklog)} • Outage{" "}
                    {fmtNum(hovered.utilityOutageMins30d)}m
                  </div>
                  <Divider />
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelected(hovered);
                        setOpenDetail(true);
                      }}
                    >
                      Open Detail
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        window.__toast?.({
                          tone: "warn",
                          title: "Triage Started",
                          msg: "Started hotspot triage (mock): dispatch + outreach + audit log entry.",
                        });
                      }}
                    >
                      Start Triage
                    </Button>
                  </div>
                </div>
              ) : null}

              <svg
                viewBox={`0 0 ${base.W} ${base.H}`}
                style={{ width: "100%", height: "100%", display: "block" }}
              >
                <g transform={mapTransform}>
                  {/* Water (river) */}
                  <path
                    d={`M ${base.river[0][0]} ${base.river[0][1]}
                      C ${base.river[1][0]} ${base.river[1][1]},
                        ${base.river[2][0]} ${base.river[2][1]},
                        ${base.river[3][0]} ${base.river[3][1]}
                      S ${base.river[4][0]} ${base.river[4][1]},
                        ${base.river[5][0]} ${base.river[5][1]}`}
                    stroke="#b6d6ee"
                    strokeWidth="110"
                    fill="none"
                    opacity="0.42"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${base.river[0][0]} ${base.river[0][1]}
                      C ${base.river[1][0]} ${base.river[1][1]},
                        ${base.river[2][0]} ${base.river[2][1]},
                        ${base.river[3][0]} ${base.river[3][1]}
                      S ${base.river[4][0]} ${base.river[4][1]},
                        ${base.river[5][0]} ${base.river[5][1]}`}
                    stroke="#7fb4da"
                    strokeWidth="26"
                    fill="none"
                    opacity="0.22"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Parks */}
                  {base.parks.map((p, i) => (
                    <g key={`park-${i}`}>
                      <rect
                        x={p.x}
                        y={p.y}
                        width={p.w}
                        height={p.h}
                        rx="24"
                        fill="#d7ecd9"
                        opacity="0.95"
                      />
                      <rect
                        x={p.x}
                        y={p.y}
                        width={p.w}
                        height={p.h}
                        rx="24"
                        fill="none"
                        stroke="rgba(16,24,40,0.10)"
                      />
                      <text
                        x={p.x + 18}
                        y={p.y + 28}
                        fontSize="16"
                        fontWeight="800"
                        fill="rgba(16,24,40,0.55)"
                      >
                        {p.name}
                      </text>
                    </g>
                  ))}

                  {/* Industrial corridor */}
                  {base.industrial.map((l, i) => (
                    <line
                      key={`ind-${i}`}
                      x1={l.x1}
                      y1={l.y1}
                      x2={l.x2}
                      y2={l.y2}
                      stroke="rgba(16,24,40,0.12)"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                  ))}

                  {/* Ring highways */}
                  {base.rings.map((r, i) => (
                    <g key={`ring-${i}`}>
                      <circle
                        cx={r.cx}
                        cy={r.cy}
                        r={r.r}
                        stroke="rgba(20,30,45,0.55)"
                        strokeWidth="14"
                        fill="none"
                        opacity="0.26"
                      />
                      <circle
                        cx={r.cx}
                        cy={r.cy}
                        r={r.r}
                        stroke="rgba(255,255,255,0.85)"
                        strokeWidth="3"
                        fill="none"
                        opacity="0.22"
                      />
                    </g>
                  ))}

                  {/* Radial arterials */}
                  {base.radials.map((l, i) => (
                    <line
                      key={`rad-${i}`}
                      x1={l.x1}
                      y1={l.y1}
                      x2={l.x2}
                      y2={l.y2}
                      stroke="rgba(20,30,45,0.55)"
                      strokeWidth="4"
                      opacity="0.22"
                      strokeLinecap="round"
                    />
                  ))}

                  {/* Transit spine */}
                  <path
                    d={pathFromPoints(base.transit)}
                    fill="none"
                    stroke="rgba(43,108,255,0.85)"
                    strokeWidth="6"
                    opacity="0.32"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={pathFromPoints(base.transit)}
                    fill="none"
                    stroke="rgba(255,255,255,0.95)"
                    strokeWidth="2"
                    opacity="0.26"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Residential grid */}
                  {base.resLines.map((g, i) => (
                    <line
                      key={`res-${i}`}
                      x1={g.x1}
                      y1={g.y1}
                      x2={g.x2}
                      y2={g.y2}
                      stroke="rgba(16,24,40,0.22)"
                      strokeWidth="1"
                      opacity="0.16"
                    />
                  ))}

                  {/* CBD grid */}
                  {base.cbdLines.map((g, i) => (
                    <line
                      key={`cbd-${i}`}
                      x1={g.x1}
                      y1={g.y1}
                      x2={g.x2}
                      y2={g.y2}
                      stroke="rgba(16,24,40,0.40)"
                      strokeWidth="1.25"
                      opacity="0.32"
                    />
                  ))}

                  {/* Neighborhood overlays (choropleth under streets but visible) */}
                  {neighborhoods.map((n) => {
                    const pts = (n.polygon || [])
                      .map((p) => `${p[0]},${p[1]}`)
                      .join(" ");
                    const v01 = normalizeMetric(mode, n);
                    const fill = fillByMode(mode, v01);
                    const c = centroid(n.polygon || []);
                    const isSel = selected?.id === n.id;

                    return (
                      <g key={n.id}>
                        <polygon
                          points={pts}
                          fill={fill}
                          stroke={
                            isSel
                              ? "rgba(2,132,199,0.85)"
                              : "rgba(16,24,40,0.18)"
                          }
                          strokeWidth={isSel ? 2.4 : 1}
                          style={{ cursor: "pointer" }}
                          onMouseEnter={() => setHovered(n)}
                          onMouseLeave={() =>
                            setHovered((h) => (h?.id === n.id ? null : h))
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected(n);
                            setOpenDetail(true);
                          }}
                        />
                        <text
                          x={c.x}
                          y={c.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize="13"
                          fontWeight="900"
                          fill="rgba(16,24,40,0.72)"
                          style={{ pointerEvents: "none" }}
                        >
                          {n.shortLabel || n.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* Landmarks (subtle labels) */}
                  {base.landmarks.map((l, i) => (
                    <text
                      key={`lm-${i}`}
                      x={l.x}
                      y={l.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="18"
                      fontWeight="900"
                      fill="rgba(16,24,40,0.22)"
                      style={{ pointerEvents: "none" }}
                    >
                      {l.label}
                    </text>
                  ))}

                  {/* Hotspot pins (above everything) */}
                  {hotspots.map((h) => {
                    const r = 10 + h.severity01 * 10;
                    const col = hotspotColor(h.type);
                    return (
                      <g
                        key={h.id}
                        transform={`translate(${h.x} ${h.y})`}
                        style={{ cursor: "pointer" }}
                        onMouseEnter={() => {
                          const n = neighborhoods.find(
                            (nn) => nn.id === h.neighborhoodId
                          );
                          if (n) setHovered(n);
                        }}
                        onMouseLeave={() => setHovered(null)}
                        onClick={(e) => {
                          e.stopPropagation();
                          const n = neighborhoods.find(
                            (nn) => nn.id === h.neighborhoodId
                          );
                          if (n) {
                            setSelected(n);
                            setOpenDetail(true);
                          }
                          window.__toast?.({
                            tone: "warn",
                            title: "Hotspot",
                            msg: `${h.label}: ${h.details}`,
                          });
                        }}
                      >
                        <circle r={r + 10} fill={col} opacity="0.08" />
                        <circle r={r + 3} fill={col} opacity="0.14" />
                        <circle r={r} fill={col} opacity="0.94" />
                        <text
                          x="0"
                          y="1"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize="14"
                          fontWeight="900"
                          fill="#fff"
                        >
                          {hotspotGlyph(h.type)}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>

            <Divider />
            <div className="muted">
              Tip: Put your cursor over the map panel and use mouse wheel /
              trackpad pinch to zoom.
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="card">
          <div className="cardHead">
            <div>
              <div className="cardTitle">Neighborhood Intelligence</div>
              <div className="cardSub">
                Operators can quickly identify high crime zones, price clusters,
                tax burden, backlog, and outages.
              </div>
            </div>
            <div className="cardRight">
              <Badge tone="neutral">
                {fmtNum(filteredNeighborhoods.length)} shown
              </Badge>
            </div>
          </div>

          <div className="cardBody">
            <Tabs
              tabs={[
                { id: "hotspots", label: "Hotspots" },
                { id: "table", label: "Neighborhood Table" },
              ]}
              active={tab}
              onChange={setTab}
            />

            <Divider />

            {tab === "hotspots" ? (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                {topHotspots.length ? (
                  topHotspots.map((h) => {
                    const n = neighborhoods.find(
                      (nn) => nn.id === h.neighborhoodId
                    );
                    return (
                      <button
                        key={h.id}
                        type="button"
                        className="cmdItem"
                        onClick={() => {
                          const dx = (base.W / 2 - h.x) * zoom;
                          const dy = (base.H / 2 - h.y) * zoom;
                          setPan({
                            x: clamp(dx, -1600, 1600),
                            y: clamp(dy, -1200, 1200),
                          });
                          if (n) {
                            setSelected(n);
                            setOpenDetail(true);
                          }
                        }}
                        style={{ textAlign: "left" }}
                      >
                        <div
                          className="cmdTitle"
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 10,
                          }}
                        >
                          <span>
                            {hotspotGlyph(h.type)} {h.label}
                            {n ? ` — ${n.name}` : ""}
                          </span>
                          <Badge tone={toneByRisk01(h.severity01)}>
                            {Math.round(h.severity01 * 100)}%
                          </Badge>
                        </div>
                        <div className="cmdDesc">{h.details}</div>
                      </button>
                    );
                  })
                ) : (
                  <div className="muted">
                    No hotspots found. Add higher crime/backlog/outage values to
                    mockData to see pins.
                  </div>
                )}
              </div>
            ) : (
              <Table columns={cols} rows={filteredNeighborhoods} />
            )}
          </div>
        </div>
      </div>

      {/* DETAIL MODAL */}
      <Modal
        open={openDetail}
        onClose={() => setOpenDetail(false)}
        title={
          selected ? `Neighborhood: ${selected.name}` : "Neighborhood Detail"
        }
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <Button variant="secondary" onClick={() => setOpenDetail(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                window.__toast?.({
                  tone: "warn",
                  title: "Response Workflow Started",
                  msg: "Triggered response workflow (mock): dispatch + outreach + compliance logging.",
                });
              }}
            >
              Start Response Workflow
            </Button>
          </div>
        }
      >
        {selected ? (
          <>
            <div className="grid grid-3">
              <Card
                title="Crime & Safety"
                subtitle="Incidents and response posture"
                right={
                  <Badge tone={toneByRisk01((selected.crimeIndex || 0) / 100)}>
                    Crime {fmtNum(selected.crimeIndex)}/100
                  </Badge>
                }
              >
                <div className="statGrid">
                  <Stat
                    label="Crime Index"
                    value={`${fmtNum(selected.crimeIndex)}/100`}
                    delta={-0.4}
                  />
                  <Stat
                    label="Open Cases"
                    value={fmtNum(selected.openCases)}
                    delta={+0.2}
                  />
                  <Stat
                    label="Avg Response"
                    value={`${fmtNum(selected.avgResponseMins)} min`}
                    delta={-0.1}
                  />
                </div>
                <Divider />
                <div className="muted">
                  Typical actions: patrol allocation, lighting work orders,
                  community alerts, evidence packs.
                </div>
              </Card>

              <Card
                title="Housing"
                subtitle="Prices, rents, vacancy"
                right={<Badge tone="neutral">Market</Badge>}
              >
                <div className="statGrid">
                  <Stat
                    label="Median Home"
                    value={fmtMoney(selected.medianHomePrice)}
                    delta={+1.1}
                  />
                  <Stat
                    label="Median Rent"
                    value={fmtMoney(selected.medianRent)}
                    delta={+0.6}
                  />
                  <Stat
                    label="Vacancy"
                    value={fmtPct01(selected.vacancyRate)}
                    delta={-0.2}
                  />
                </div>
                <Divider />
                <div className="muted">
                  Actions: zoning simulation, voucher program, affordability
                  evidence pack.
                </div>
              </Card>

              <Card
                title="Ops Pressure"
                subtitle="Permits + work orders + utilities"
                right={<Badge tone="warn">Ops</Badge>}
              >
                <div className="statGrid">
                  <Stat
                    label="Permit Backlog"
                    value={fmtNum(selected.permitBacklog)}
                    delta={+0.7}
                  />
                  <Stat
                    label="Work Orders"
                    value={fmtNum(selected.workOrdersOpen)}
                    delta={+0.3}
                  />
                  <Stat
                    label="Outage mins (30d)"
                    value={`${fmtNum(selected.utilityOutageMins30d)}m`}
                    delta={-0.4}
                  />
                </div>
                <Divider />
                <div className="muted">
                  Actions: dispatch crews, reroute SLA, notify citizens, audit
                  logging.
                </div>
              </Card>
            </div>

            <Divider />

            <Card
              title="Trend Signals"
              subtitle="Last 10 periods (mock trend lines)"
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
                      title: "Evidence Pack",
                      msg: "Generated evidence pack (mock): KPIs, sources, redaction policy, audit trace.",
                    })
                  }
                >
                  Generate Evidence Pack
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "warn",
                      title: "Policy Draft",
                      msg: "Opened PolicyMind policy draft template (mock): targeted intervention plan + KPIs.",
                    })
                  }
                >
                  Open Policy Draft
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.__toast?.({
                      tone: "neutral",
                      title: "InfraNet",
                      msg: "Prepared InfraNet dispatch bundle (mock): assets + crew + materials + SLA.",
                    })
                  }
                >
                  Prepare Dispatch Bundle
                </Button>
              </div>
            </Card>
          </>
        ) : (
          <div className="muted">Select a neighborhood or hotspot.</div>
        )}
      </Modal>
    </>
  );
}
