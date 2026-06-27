import { useState } from "react";
import { useListIncidents } from "@workspace/api-client-react";
import { Plus, Filter } from "lucide-react";
import { Link } from "wouter";

const MONO = { fontFamily: "'Space Mono', monospace" };

const severityColor: Record<string, string> = {
  critical: "#ef4444",
  high:     "#f97316",
  medium:   "#eab308",
  low:      "#3b82f6",
};

const statusStyle: Record<string, { color: string; border: string }> = {
  active:      { color: "#ef4444", border: "rgba(239,68,68,0.3)" },
  pending:     { color: "#eab308", border: "rgba(234,179,8,0.3)" },
  verified:    { color: "#3b82f6", border: "rgba(59,130,246,0.3)" },
  resolved:    { color: "#10b981", border: "rgba(16,185,129,0.3)" },
  false_alarm: { color: "#64748b", border: "rgba(100,116,139,0.3)" },
};

const typeIcon: Record<string, string> = {
  fire: "🔥", flood: "🌊", earthquake: "⚡", medical: "+",
  chemical: "☣", infrastructure: "🏗", other: "!",
};

export default function IncidentsList() {
  const [filterSeverity, setFilterSeverity] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const { data: incidents, isLoading } = useListIncidents({
    ...(filterSeverity ? { severity: filterSeverity as any } : {}),
    ...(filterStatus ? { status: filterStatus as any } : {}),
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[0.15em] uppercase text-white" style={MONO}>
            Incident Registry
          </h1>
          <p className="text-xs text-slate-500 mt-1 tracking-wider uppercase" style={MONO}>
            {incidents?.length ?? "—"} reports on record
          </p>
        </div>
        <Link href="/incidents/new">
          <button
            data-testid="button-report-incident"
            className="flex items-center gap-2 px-4 py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white"
            style={{ ...MONO, background: "#DC2626" }}
          >
            <Plus className="h-3 w-3" />
            Report Incident
          </button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center border border-slate-800/60 px-4 py-3" style={{ background: "#0f1117" }}>
        <Filter className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
        <span className="text-[10px] tracking-[0.2em] uppercase text-slate-500 mr-2" style={MONO}>Filter:</span>
        {["critical", "high", "medium", "low"].map(s => (
          <button
            key={s}
            onClick={() => setFilterSeverity(filterSeverity === s ? "" : s)}
            className="px-3 py-1 text-[10px] tracking-wider uppercase font-bold border transition-all"
            style={{
              ...MONO,
              borderColor: filterSeverity === s ? severityColor[s] : "rgba(100,116,139,0.3)",
              color: filterSeverity === s ? severityColor[s] : "#64748b",
              background: filterSeverity === s ? `${severityColor[s]}15` : "transparent",
            }}
          >
            {s}
          </button>
        ))}
        <div className="w-px h-4 bg-slate-800" />
        {["active", "pending", "verified", "resolved"].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(filterStatus === s ? "" : s)}
            className="px-3 py-1 text-[10px] tracking-wider uppercase font-bold border transition-all"
            style={{
              ...MONO,
              borderColor: filterStatus === s ? (statusStyle[s]?.color ?? "#64748b") : "rgba(100,116,139,0.3)",
              color: filterStatus === s ? (statusStyle[s]?.color ?? "#64748b") : "#64748b",
              background: filterStatus === s ? `${statusStyle[s]?.color}15` : "transparent",
            }}
          >
            {s}
          </button>
        ))}
        {(filterSeverity || filterStatus) && (
          <button
            onClick={() => { setFilterSeverity(""); setFilterStatus(""); }}
            className="text-[10px] text-slate-500 hover:text-slate-300 ml-auto tracking-wider uppercase"
            style={MONO}
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="border border-slate-800/60 overflow-hidden" style={{ background: "#0f1117" }}>
        {/* Table header */}
        <div
          className="grid text-[10px] tracking-[0.15em] uppercase text-slate-600 border-b border-slate-800/60 px-4 py-3"
          style={{ ...MONO, gridTemplateColumns: "80px 1fr 100px 90px 110px 160px 80px" }}
        >
          <div>ID</div>
          <div>Title</div>
          <div>Type</div>
          <div>Severity</div>
          <div>Status</div>
          <div>Reported</div>
          <div className="text-right">Action</div>
        </div>

        {isLoading
          ? [...Array(5)].map((_, i) => (
              <div key={i} className="px-4 py-4 border-b border-slate-800/40 flex gap-4 animate-pulse">
                {[80, 240, 80, 80, 90, 140, 60].map((w, j) => (
                  <div key={j} className="h-3 rounded" style={{ width: w, background: "#1e2230", flexShrink: 0 }} />
                ))}
              </div>
            ))
          : incidents?.length
            ? incidents.map(inc => {
                const sevColor = severityColor[inc.severity] ?? "#64748b";
                const statSty = statusStyle[inc.status] ?? { color: "#64748b", border: "rgba(100,116,139,0.3)" };
                return (
                  <div
                    key={inc.id}
                    data-testid={`row-incident-${inc.id}`}
                    className="grid items-center px-4 py-3.5 border-b border-slate-800/30 hover:bg-white/3 transition-colors"
                    style={{ gridTemplateColumns: "80px 1fr 100px 90px 110px 160px 80px" }}
                  >
                    <div className="text-[10px] text-slate-600" style={MONO}>
                      #{String(inc.id).padStart(4, "0")}
                    </div>
                    <div className="min-w-0 pr-3">
                      <div className="text-sm font-medium text-slate-200 truncate">{inc.title}</div>
                      <div className="text-[10px] text-slate-600 truncate mt-0.5" style={MONO}>{inc.address}</div>
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider" style={MONO}>
                      {typeIcon[inc.type] ? `${typeIcon[inc.type]} ` : ""}{inc.type}
                    </div>
                    <div>
                      <span
                        className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                        style={{ ...MONO, color: sevColor, background: `${sevColor}18`, border: `1px solid ${sevColor}40` }}
                      >
                        {inc.severity}
                      </span>
                    </div>
                    <div>
                      <span
                        className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                        style={{ ...MONO, color: statSty.color, border: `1px solid ${statSty.border}` }}
                      >
                        {inc.status.replace("_", " ")}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500" style={MONO}>
                      {new Date(inc.reportedAt).toLocaleString()}
                    </div>
                    <div className="text-right">
                      <Link href={`/incidents/${inc.id}`}>
                        <button
                          className="text-[10px] tracking-[0.15em] uppercase font-bold transition-colors"
                          style={{ ...MONO, color: "#DC2626" }}
                        >
                          View →
                        </button>
                      </Link>
                    </div>
                  </div>
                );
              })
            : (
              <div className="py-16 text-center text-xs text-slate-600" style={MONO}>
                No incidents found
              </div>
            )
        }
      </div>
    </div>
  );
}
