import { useListIncidents, useListHazardZones, useListResources } from "@workspace/api-client-react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Skeleton } from "@/components/ui/skeleton";

const createPulsingIcon = (color: string, label: string) => {
  return L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;width:32px;height:32px;border-radius:50%;background:${color};opacity:0.25;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>
        <div style="width:16px;height:16px;border-radius:50%;background:${color};border:2.5px solid white;box-shadow:0 0 10px ${color};position:relative;z-index:1;display:flex;align-items:center;justify-content:center;">
        </div>
      </div>
      <style>@keyframes ping{75%,100%{transform:scale(2);opacity:0}}</style>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
};

const createResourceIcon = (color: string) => {
  return L.divIcon({
    className: "",
    html: `
      <div style="width:14px;height:14px;border-radius:2px;background:${color};border:2px solid white;box-shadow:0 0 6px ${color};"></div>
    `,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });
};

const severityConfig: Record<string, { color: string; label: string }> = {
  critical: { color: "#ef4444", label: "CRITICAL" },
  high:     { color: "#f97316", label: "HIGH" },
  medium:   { color: "#eab308", label: "MEDIUM" },
  low:      { color: "#3b82f6", label: "LOW" },
};

const hazardLevelColor = (level: string) => {
  if (level === "emergency") return "#ef4444";
  if (level === "warning") return "#f97316";
  return "#eab308";
};

export default function LiveMap() {
  const { data: incidents, isLoading: loadingIncidents } = useListIncidents();
  const { data: zones, isLoading: loadingZones } = useListHazardZones();
  const { data: resources, isLoading: loadingResources } = useListResources();

  if (loadingIncidents || loadingZones || loadingResources) {
    return <Skeleton className="w-full h-[calc(100vh-8rem)] rounded-none" style={{ background: "#0f1117" }} />;
  }

  const center: [number, number] = incidents?.[0]
    ? [incidents[0].lat, incidents[0].lng]
    : [37.7749, -122.4194];

  const activeIncidents = incidents?.filter(i => !["resolved", "false_alarm"].includes(i.status)) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-xl font-bold tracking-[0.15em] uppercase text-white"
            style={{ fontFamily: "'Space Mono', monospace" }}
          >
            Live Operations Map
          </h1>
          <p className="text-xs text-slate-500 mt-1 tracking-wider uppercase" style={{ fontFamily: "'Space Mono', monospace" }}>
            {activeIncidents.length} active incidents — {zones?.filter(z => z.active).length ?? 0} hazard zones
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-xs text-slate-400 tracking-widest uppercase" style={{ fontFamily: "'Space Mono', monospace" }}>Live</span>
        </div>
      </div>

      <div className="relative border border-slate-800 overflow-hidden" style={{ height: "calc(100vh - 13rem)", minHeight: 500 }}>
        <MapContainer
          center={center}
          zoom={12}
          style={{ height: "100%", width: "100%", zIndex: 0 }}
        >
          {/* Dark CartoDB tiles */}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap contributors'
            maxZoom={20}
          />

          {/* Hazard Zones */}
          {zones?.filter(z => z.active).map(zone => (
            <Circle
              key={`zone-${zone.id}`}
              center={[zone.centerLat, zone.centerLng]}
              radius={zone.radiusKm * 1000}
              pathOptions={{
                color: hazardLevelColor(zone.level),
                fillColor: hazardLevelColor(zone.level),
                fillOpacity: 0.12,
                weight: 1.5,
                dashArray: "6 4",
              }}
            >
              <Popup>
                <div style={{ fontFamily: "'Space Mono', monospace" }}>
                  <div className="font-bold text-xs tracking-wider uppercase mb-1" style={{ color: hazardLevelColor(zone.level) }}>
                    {zone.level} — {zone.type}
                  </div>
                  <div className="text-sm text-white font-bold mb-1">{zone.name}</div>
                  <div className="text-xs text-slate-400">{zone.description}</div>
                  <div className="text-xs text-slate-500 mt-1">Radius: {zone.radiusKm}km</div>
                </div>
              </Popup>
            </Circle>
          ))}

          {/* Incidents */}
          {activeIncidents.map(incident => {
            const cfg = severityConfig[incident.severity] ?? severityConfig.low;
            return (
              <Marker
                key={`inc-${incident.id}`}
                position={[incident.lat, incident.lng]}
                icon={createPulsingIcon(cfg.color, cfg.label)}
              >
                <Popup>
                  <div style={{ fontFamily: "'Space Mono', monospace", minWidth: 180 }}>
                    <div className="font-bold text-[10px] tracking-widest uppercase mb-1.5" style={{ color: cfg.color }}>
                      {cfg.label} — {incident.type.toUpperCase()}
                    </div>
                    <div className="text-sm text-white font-bold mb-1">{incident.title}</div>
                    <div className="text-xs text-slate-400 mb-2">{incident.address}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider">{incident.status}</span>
                      <a
                        href={`/incidents/${incident.id}`}
                        className="text-[10px] tracking-wider uppercase font-bold"
                        style={{ color: "#DC2626" }}
                      >
                        View →
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Resources */}
          {resources?.filter(r => r.lat && r.lng && r.status === "deployed").map(resource => (
            <Marker
              key={`res-${resource.id}`}
              position={[resource.lat!, resource.lng!]}
              icon={createResourceIcon("#10b981")}
            >
              <Popup>
                <div style={{ fontFamily: "'Space Mono', monospace" }}>
                  <div className="text-[10px] font-bold tracking-wider uppercase mb-1" style={{ color: "#10b981" }}>
                    {resource.type.toUpperCase()}
                  </div>
                  <div className="text-sm text-white font-bold mb-1">{resource.name}</div>
                  <div className="text-xs text-slate-400">Qty: {resource.quantity} — {resource.status}</div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div
          className="absolute bottom-5 right-5 z-[1000] p-4 border border-slate-700/60"
          style={{ background: "rgba(8,10,15,0.92)", fontFamily: "'Space Mono', monospace" }}
        >
          <div className="text-[9px] tracking-[0.25em] uppercase text-slate-500 mb-3">Legend</div>
          <div className="space-y-2">
            {Object.entries(severityConfig).map(([key, { color, label }]) => (
              <div key={key} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
                <span className="text-[10px] text-slate-300 tracking-wider">{label}</span>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded flex-shrink-0" style={{ background: "#10b981", boxShadow: "0 0 6px #10b981" }} />
              <span className="text-[10px] text-slate-300 tracking-wider">RESOURCE</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 border border-orange-500" style={{ background: "rgba(249,115,22,0.15)" }} />
              <span className="text-[10px] text-slate-300 tracking-wider">HAZARD ZONE</span>
            </div>
          </div>
        </div>

        {/* Incident count overlay */}
        <div
          className="absolute top-4 left-4 z-[1000] px-4 py-2 border border-slate-700/60"
          style={{ background: "rgba(8,10,15,0.92)", fontFamily: "'Space Mono', monospace" }}
        >
          <div className="text-[10px] tracking-[0.2em] uppercase text-slate-500">Active Threats</div>
          <div className="text-2xl font-bold text-white">{activeIncidents.length}</div>
        </div>
      </div>
    </div>
  );
}
