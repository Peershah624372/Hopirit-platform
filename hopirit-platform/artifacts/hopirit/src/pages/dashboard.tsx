import { useGetDashboardSummary, useGetHeatmapData, useGetRecentActivity } from "@workspace/api-client-react";
import { AlertTriangle, Activity, CheckCircle2, ShieldAlert, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const MONO = { fontFamily: "'Space Mono', monospace" };

const getHeatColor = (weight: number) => {
  if (weight >= 0.8) return "#ef4444";
  if (weight >= 0.6) return "#f97316";
  if (weight >= 0.3) return "#eab308";
  return "#3b82f6";
};

const activityDot = (severity: string | null) => {
  if (severity === "critical") return "#ef4444";
  if (severity === "high") return "#f97316";
  if (severity === "medium") return "#eab308";
  return "#3b82f6";
};

const formatTime = (ts: string) => {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch { return ""; }
};

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: heatmapData, isLoading: loadingHeatmap } = useGetHeatmapData();
  const { data: recentActivity, isLoading: loadingActivity } = useGetRecentActivity({ limit: 12 });

  const statCards = summary ? [
    {
      label: "Active Incidents",
      value: summary.activeIncidents,
      sub: `${summary.criticalIncidents} critical`,
      icon: AlertTriangle,
      accent: "#ef4444",
    },
    {
      label: "Resources Deployed",
      value: summary.deployedResources,
      sub: `of ${summary.totalResources} total`,
      icon: Activity,
      accent: "#f97316",
    },
    {
      label: "Resolved Today",
      value: summary.resolvedToday,
      sub: `Avg ${summary.responseTimeAvgMin}m response`,
      icon: CheckCircle2,
      accent: "#10b981",
    },
    {
      label: "Hazard Zones",
      value: summary.activeHazardZones,
      sub: `${summary.pendingIncidents} pending review`,
      icon: ShieldAlert,
      accent: "#DC2626",
    },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1
            className="text-xl font-bold tracking-[0.15em] uppercase text-white"
            style={MONO}
          >
            Command Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1 tracking-wider" style={MONO}>
            Real-time emergency operations overview
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 border border-slate-800" style={{ background: "#0f1117" }}>
          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] tracking-[0.2em] uppercase text-slate-400" style={MONO}>System Active</span>
        </div>
      </div>

      {/* Stat cards — counters only, no bars */}
      {loadingSummary ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-none" style={{ background: "#0f1117" }} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="p-5 border border-slate-800/60"
              style={{ background: "#0f1117" }}
              data-testid={`stat-${card.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] tracking-[0.15em] uppercase text-slate-500" style={MONO}>
                  {card.label}
                </span>
                <card.icon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: card.accent }} />
              </div>
              {/* Dark counter badge */}
              <div
                className="inline-flex items-baseline gap-2 px-3 py-2 mb-2"
                style={{ background: "#080a0f", border: `1px solid ${card.accent}20` }}
              >
                <span className="text-4xl font-bold text-white" style={MONO}>{card.value}</span>
              </div>
              <div className="text-[10px] text-slate-600 tracking-wider block mt-1" style={MONO}>{card.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Map + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Heatmap */}
        <div
          className="col-span-1 lg:col-span-2 border border-slate-800/60 overflow-hidden"
          style={{ background: "#0f1117" }}
        >
          <div className="px-5 py-3 border-b border-slate-800/60 flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-red-500" />
            <span className="text-[10px] tracking-[0.2em] uppercase text-slate-400" style={MONO}>
              Incident Heatmap
            </span>
          </div>
          <div style={{ height: 380, position: "relative", zIndex: 0 }}>
            {loadingHeatmap ? (
              <Skeleton className="h-full w-full rounded-none" style={{ background: "#0b0d12" }} />
            ) : (
              <MapContainer
                center={[37.7749, -122.4194]}
                zoom={11}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; CARTO &copy; OpenStreetMap contributors'
                  maxZoom={20}
                />
                {heatmapData?.map((point, i) => (
                  <CircleMarker
                    key={i}
                    center={[point.lat, point.lng]}
                    radius={Math.max(8, point.weight * 18)}
                    pathOptions={{
                      color: getHeatColor(point.weight),
                      fillColor: getHeatColor(point.weight),
                      fillOpacity: 0.7,
                      weight: 0,
                    }}
                  >
                    <Popup>
                      <div style={{ ...MONO }}>
                        <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: getHeatColor(point.weight) }}>
                          {point.type.toUpperCase()}
                        </div>
                        <div className="text-xs text-white">Intensity: {Math.round(point.weight * 100)}%</div>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            )}
          </div>
        </div>

        {/* Activity feed */}
        <div
          className="border border-slate-800/60 flex flex-col"
          style={{ background: "#0f1117" }}
        >
          <div className="px-5 py-3 border-b border-slate-800/60 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] tracking-[0.2em] uppercase text-slate-400" style={MONO}>
              Live Activity
            </span>
          </div>
          <div className="flex-1 overflow-auto" style={{ maxHeight: 380 }}>
            {loadingActivity ? (
              <div className="p-4 space-y-3">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-none" style={{ background: "#0b0d12" }} />
                ))}
              </div>
            ) : recentActivity && recentActivity.length > 0 ? (
              <div>
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 px-4 py-3 border-b border-slate-800/40 hover:bg-white/3 transition-colors"
                  >
                    <div className="mt-1.5 flex-shrink-0">
                      <div
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: activityDot(item.severity) }}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-200 leading-relaxed">{item.message}</p>
                      <p className="text-[10px] text-slate-600 mt-1 tracking-wider" style={MONO}>
                        {formatTime(item.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-xs text-slate-600" style={MONO}>
                No recent activity
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Incident type breakdown */}
      {summary?.incidentsByType && Object.keys(summary.incidentsByType).length > 0 && (
        <div
          className="border border-slate-800/60 p-5"
          style={{ background: "#0f1117" }}
        >
          <div className="text-[10px] tracking-[0.2em] uppercase text-slate-500 mb-4" style={MONO}>
            Incidents by Type
          </div>
          <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
            {Object.entries(summary.incidentsByType).map(([type, count]) => (
              <div key={type} className="text-center px-3 py-3 border border-slate-800/40" style={{ background: "#080a0f" }}>
                <div className="text-2xl font-bold text-white" style={MONO}>{count}</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-500 mt-1" style={MONO}>
                  {type}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
