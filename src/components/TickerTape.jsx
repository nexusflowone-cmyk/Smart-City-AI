// src/components/TickerTape.jsx
import React from "react";
import { Badge } from "../ui";

export default function TickerTape({ liveStatus }) {
  const items = [
    {
      label: "Event Bus Lag",
      value: `${liveStatus.eventBusLagMs}ms`,
      tone: liveStatus.eventBusLagMs > 300 ? "warn" : "good",
    },
    {
      label: "CDC Backlog",
      value: `${liveStatus.cdcBacklog}`,
      tone: liveStatus.cdcBacklog > 4000 ? "warn" : "neutral",
    },
    {
      label: "Search Index Lag",
      value: `${liveStatus.searchIndexLagSec}s`,
      tone: liveStatus.searchIndexLagSec > 120 ? "warn" : "neutral",
    },
    {
      label: "Incidents",
      value: `${liveStatus.incidentsOpen} open`,
      tone: liveStatus.incidentsOpen ? "warn" : "good",
    },
    {
      label: "Audit Ledger",
      value: liveStatus.auditLedgerWriteOk ? "OK" : "ERROR",
      tone: liveStatus.auditLedgerWriteOk ? "good" : "bad",
    },
  ];

  return (
    <div className="ticker">
      <div className="tickerRow">
        {items.map((it) => (
          <div className="tItem" key={it.label}>
            <div className="tLabel">{it.label}</div>
            <div className="tValue">{it.value}</div>
            <Badge tone={it.tone}>{it.tone.toUpperCase()}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
