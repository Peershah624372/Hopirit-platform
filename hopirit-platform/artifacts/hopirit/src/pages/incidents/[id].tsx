import { useGetIncident, getGetIncidentQueryKey, useUpdateIncident } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { MapPin, Clock, Users, Crosshair, CheckCircle2, Shield, Activity, Image, Video } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const MONO = { fontFamily: "'Space Mono', monospace" };

const severityColor: Record<string, string> = {
  critical: "#ef4444", high: "#f97316", medium: "#eab308", low: "#3b82f6",
};

const statusColor: Record<string, string> = {
  active: "#ef4444", pending: "#eab308", verified: "#3b82f6", resolved: "#10b981", false_alarm: "#64748b",
};

function MetaItem({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-800/40 last:border-0">
      <Icon className="h-3.5 w-3.5 text-slate-600 mt-0.5 flex-shrink-0" />
      <div>
        <div className="text-[10px] tracking-[0.15em] uppercase text-slate-600 mb-0.5" style={MONO}>{label}</div>
        <div className="text-sm text-slate-200">{value}</div>
      </div>
    </div>
  );
}

export default function IncidentDetail({ id }: { id: number }) {
  const { data: incident, isLoading } = useGetIncident(id, { query: { enabled: !!id, queryKey: getGetIncidentQueryKey(id) } });
  const updateIncident = useUpdateIncident();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleStatus = (status: "pending" | "verified" | "active" | "resolved" | "false_alarm") => {
    updateIncident.mutate({ id, data: { status } }, {
      onSuccess: (data) => {
        toast({ title: "Status updated" });
        queryClient.setQueryData(getGetIncidentQueryKey(id), data);
      },
      onError: () => toast({ variant: "destructive", title: "Update failed" }),
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-2/3 rounded-none" style={{ background: "#0f1117" }} />
        <div className="grid grid-cols-3 gap-4">
          <Skeleton className="col-span-2 h-96 rounded-none" style={{ background: "#0f1117" }} />
          <Skeleton className="h-96 rounded-none" style={{ background: "#0f1117" }} />
        </div>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="py-24 text-center text-xs text-slate-600" style={MONO}>
        Incident not found
      </div>
    );
  }

  const sevColor = severityColor[incident.severity] ?? "#64748b";
  const statColor = statusColor[incident.status] ?? "#64748b";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <span
              className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest"
              style={{ ...MONO, color: sevColor, border: `1px solid ${sevColor}45`, background: `${sevColor}12` }}
            >
              {incident.severity}
            </span>
            <span
              className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest border"
              style={{ ...MONO, color: statColor, borderColor: `${statColor}45` }}
            >
              {incident.status.replace("_", " ")}
            </span>
            <span className="text-[10px] text-slate-600 uppercase tracking-widest" style={MONO}>
              INC-{String(incident.id).padStart(5, "0")}
            </span>
          </div>
          <h1 className="text-xl font-bold text-white" style={MONO}>{incident.title}</h1>
          <p className="text-xs text-slate-500 mt-1 tracking-wider uppercase" style={MONO}>
            {incident.type} — {incident.address}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 flex-shrink-0">
          {incident.status === "pending" && (
            <button onClick={() => handleStatus("verified")} disabled={updateIncident.isPending}
              className="flex items-center gap-1.5 px-3 py-2 text-[10px] tracking-widest uppercase font-bold border border-blue-500/40 text-blue-400 hover:bg-blue-500/10 transition-all" style={MONO}>
              <CheckCircle2 className="h-3 w-3" /> Verify
            </button>
          )}
          {["pending","verified"].includes(incident.status) && (
            <button onClick={() => handleStatus("active")} disabled={updateIncident.isPending}
              className="flex items-center gap-1.5 px-3 py-2 text-[10px] tracking-widest uppercase font-bold border border-orange-500/40 text-orange-400 hover:bg-orange-500/10 transition-all" style={MONO}>
              <Activity className="h-3 w-3" /> Activate
            </button>
          )}
          {["verified","active"].includes(incident.status) && (
            <button onClick={() => handleStatus("resolved")} disabled={updateIncident.isPending}
              className="flex items-center gap-1.5 px-3 py-2 text-[10px] tracking-widest uppercase font-bold border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 transition-all" style={MONO}>
              <Shield className="h-3 w-3" /> Resolve
            </button>
          )}
          {["pending","verified"].includes(incident.status) && (
            <button onClick={() => handleStatus("false_alarm")} disabled={updateIncident.isPending}
              className="flex items-center gap-1.5 px-3 py-2 text-[10px] tracking-widest uppercase font-bold border border-red-500/40 text-red-400 hover:bg-red-500/10 transition-all" style={MONO}>
              False Alarm
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Map + Details */}
        <div className="col-span-1 lg:col-span-2 space-y-4">
          {/* Map */}
          <div className="border border-slate-800/60 overflow-hidden" style={{ background: "#0f1117" }}>
            <div className="px-4 py-2.5 border-b border-slate-800/60 flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-red-500" />
              <span className="text-[10px] tracking-[0.2em] uppercase text-slate-400" style={MONO}>Location</span>
            </div>
            <div style={{ height: 280, position: "relative", zIndex: 0 }}>
              <MapContainer center={[incident.lat, incident.lng]} zoom={15} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; CARTO &copy; OpenStreetMap contributors'
                />
                <Marker position={[incident.lat, incident.lng]}>
                  <Popup>
                    <div style={{ ...MONO, color: "#e2e8f0", background: "#0f1117" }}>
                      <div className="font-bold text-xs">{incident.title}</div>
                      <div className="text-xs text-slate-400 mt-1">{incident.address}</div>
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
            <div className="px-4 py-2.5 border-t border-slate-800/60">
              <p className="text-xs text-slate-300">{incident.address}</p>
              <p className="text-[10px] text-slate-600 mt-0.5" style={MONO}>{incident.lat.toFixed(6)}, {incident.lng.toFixed(6)}</p>
            </div>
          </div>

          {/* Description */}
          <div className="border border-slate-800/60 p-5" style={{ background: "#0f1117" }}>
            <div className="text-[10px] tracking-[0.2em] uppercase text-slate-500 mb-3" style={MONO}>Description</div>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
              {incident.description || "No description provided."}
            </p>
            {incident.affectedCount != null && incident.affectedCount > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-800/40 flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-slate-600" />
                <span className="text-[10px] text-slate-500 tracking-wider uppercase" style={MONO}>
                  ~{incident.affectedCount} persons affected
                </span>
              </div>
            )}
          </div>

          {/* Media */}
          {incident.mediaUrls && incident.mediaUrls.length > 0 && (
            <div className="border border-slate-800/60 p-5" style={{ background: "#0f1117" }}>
              <div className="text-[10px] tracking-[0.2em] uppercase text-slate-500 mb-3" style={MONO}>
                Media Evidence ({incident.mediaUrls.length} file{incident.mediaUrls.length !== 1 ? "s" : ""})
              </div>
              <div className="grid grid-cols-3 gap-3">
                {incident.mediaUrls.map((url, i) => {
                  const isVideo = incident.mediaTypes?.[i] === "video";
                  return (
                    <div key={i} className="border border-slate-800/60 flex flex-col items-center justify-center aspect-video" style={{ background: "#080a0f" }}>
                      {isVideo ? (
                        <Video className="h-6 w-6 text-slate-600" />
                      ) : (
                        <Image className="h-6 w-6 text-slate-600" />
                      )}
                      <span className="text-[10px] text-slate-600 mt-1 uppercase tracking-wider" style={MONO}>
                        {isVideo ? "Video" : "Photo"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Metadata + Resources */}
        <div className="space-y-4">
          {/* Metadata */}
          <div className="border border-slate-800/60 px-5 py-4" style={{ background: "#0f1117" }}>
            <div className="text-[10px] tracking-[0.2em] uppercase text-slate-500 mb-3" style={MONO}>Metadata</div>
            <MetaItem icon={Clock} label="Reported At" value={new Date(incident.reportedAt).toLocaleString()} />
            <MetaItem icon={Users} label="Reported By" value={incident.reportedBy} />
            <MetaItem icon={Crosshair} label="Priority Score" value={incident.priorityScore ? `${incident.priorityScore}/10` : "Not scored"} />
            {incident.verifiedAt && (
              <MetaItem icon={CheckCircle2} label="Verified At" value={new Date(incident.verifiedAt).toLocaleString()} />
            )}
            {incident.resolvedAt && (
              <MetaItem icon={Shield} label="Resolved At" value={new Date(incident.resolvedAt).toLocaleString()} />
            )}
          </div>

          {/* Assigned Resources */}
          <div className="border border-slate-800/60 px-5 py-4" style={{ background: "#0f1117" }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-[10px] tracking-[0.2em] uppercase text-slate-500" style={MONO}>Assigned Resources</div>
              <span className="text-[10px] text-slate-600" style={MONO}>{incident.assignedResources?.length ?? 0}</span>
            </div>
            {incident.assignedResources && incident.assignedResources.length > 0 ? (
              <div className="space-y-2">
                {incident.assignedResources.map((res, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 border border-slate-800/40" style={{ background: "#080a0f" }}>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#10b981" }} />
                    <span className="text-xs text-slate-300">{res}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-[10px] text-slate-700" style={MONO}>
                No resources assigned
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
