import { useState } from "react";
import { useListHazardZones, useCreateHazardZone, getListHazardZonesQueryKey, useUpdateHazardZone } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, ShieldAlert } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const MONO = { fontFamily: "'Space Mono', monospace" };

const hazardSchema = z.object({
  name: z.string().min(2),
  type: z.enum(["flood", "fire", "chemical", "structural", "evacuation"]),
  level: z.enum(["watch", "warning", "emergency"]),
  centerLat: z.coerce.number(),
  centerLng: z.coerce.number(),
  radiusKm: z.coerce.number().min(0.1),
  description: z.string().optional(),
});

const levelConfig: Record<string, { color: string; border: string }> = {
  emergency: { color: "#ef4444", border: "rgba(239,68,68,0.35)" },
  warning:   { color: "#f97316", border: "rgba(249,115,22,0.35)" },
  watch:     { color: "#eab308", border: "rgba(234,179,8,0.35)" },
};

const inputCls = "w-full bg-transparent border border-slate-700/60 text-slate-200 text-sm px-3 py-2.5 focus:outline-none focus:border-red-600 transition-colors placeholder:text-slate-600 rounded-none";

export default function HazardZones() {
  const { data: zones, isLoading } = useListHazardZones();
  const createZone = useCreateHazardZone();
  const updateZone = useUpdateHazardZone();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof hazardSchema>>({
    resolver: zodResolver(hazardSchema),
    defaultValues: { name: "", type: "flood", level: "watch", centerLat: 0, centerLng: 0, radiusKm: 1, description: "" },
  });

  const onSubmit = (data: z.infer<typeof hazardSchema>) => {
    createZone.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Hazard zone established" });
        queryClient.invalidateQueries({ queryKey: getListHazardZonesQueryKey() });
        setOpen(false);
        form.reset();
      },
      onError: () => toast({ variant: "destructive", title: "Failed to establish zone" }),
    });
  };

  const toggleActive = (id: number, active: boolean) => {
    updateZone.mutate({ id, data: { active: !active } }, {
      onSuccess: () => {
        toast({ title: active ? "Zone deactivated" : "Zone activated" });
        queryClient.invalidateQueries({ queryKey: getListHazardZonesQueryKey() });
      },
    });
  };

  const activeCount = zones?.filter(z => z.active).length ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[0.15em] uppercase text-white" style={MONO}>
            Hazard Zones
          </h1>
          <p className="text-xs text-slate-500 mt-1 tracking-wider uppercase" style={MONO}>
            {activeCount} active zones — {(zones?.length ?? 0) - activeCount} inactive
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button
              data-testid="button-declare-zone"
              className="flex items-center gap-2 px-4 py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white"
              style={{ ...MONO, background: "#DC2626" }}
            >
              <Plus className="h-3 w-3" /> Declare Zone
            </button>
          </DialogTrigger>
          <DialogContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
            <DialogHeader>
              <DialogTitle className="text-sm tracking-[0.15em] uppercase text-white" style={MONO}>
                Declare Hazard Zone
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Zone Name</label>
                    <FormControl><Input placeholder="Sector 4 Flood Plain" {...field} className={inputCls} /></FormControl>
                    <FormMessage className="text-[10px] text-red-500" style={MONO} />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-3">
                  <FormField control={form.control} name="type" render={({ field }) => (
                    <FormItem>
                      <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Hazard Type</label>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-transparent border-slate-700/60 text-slate-200 rounded-none" style={MONO}>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
                          {["flood","fire","chemical","structural","evacuation"].map(t => (
                            <SelectItem key={t} value={t} className="text-slate-200 capitalize" style={MONO}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="level" render={({ field }) => (
                    <FormItem>
                      <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Threat Level</label>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-transparent border-slate-700/60 text-slate-200 rounded-none" style={MONO}>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
                          <SelectItem value="watch" className="text-slate-200" style={MONO}>Watch</SelectItem>
                          <SelectItem value="warning" className="text-slate-200" style={MONO}>Warning</SelectItem>
                          <SelectItem value="emergency" className="text-slate-200" style={MONO}>Emergency</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {(["centerLat","centerLng","radiusKm"] as const).map((name, i) => (
                    <FormField key={name} control={form.control} name={name} render={({ field }) => (
                      <FormItem>
                        <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>
                          {["Latitude","Longitude","Radius (km)"][i]}
                        </label>
                        <FormControl><Input type="number" step="any" {...field} className={inputCls} /></FormControl>
                      </FormItem>
                    )} />
                  ))}
                </div>
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Description</label>
                    <FormControl><Input placeholder="Hazard details, instructions..." {...field} className={inputCls} /></FormControl>
                  </FormItem>
                )} />
                <button
                  type="submit"
                  disabled={createZone.isPending}
                  className="w-full py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white disabled:opacity-50"
                  style={{ ...MONO, background: "#DC2626" }}
                >
                  {createZone.isPending ? "Establishing..." : "Establish Zone"}
                </button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border border-slate-800/60 overflow-hidden" style={{ background: "#0f1117" }}>
        <div
          className="grid text-[10px] tracking-[0.15em] uppercase text-slate-600 border-b border-slate-800/60 px-5 py-3"
          style={{ ...MONO, gridTemplateColumns: "1fr 100px 110px 180px 120px" }}
        >
          <div>Zone Name</div><div>Type</div><div>Level</div><div>Center / Radius</div><div className="text-right">Status</div>
        </div>
        {isLoading
          ? [...Array(4)].map((_, i) => (
              <div key={i} className="px-5 py-4 border-b border-slate-800/30 flex gap-6 animate-pulse">
                {[200, 80, 80, 140, 80].map((w, j) => (
                  <div key={j} className="h-3 rounded" style={{ width: w, background: "#1e2230", flexShrink: 0 }} />
                ))}
              </div>
            ))
          : zones?.length
            ? zones.map(zone => {
                const lc = levelConfig[zone.level] ?? levelConfig.watch;
                return (
                  <div
                    key={zone.id}
                    data-testid={`row-zone-${zone.id}`}
                    className={`grid items-center px-5 py-3.5 border-b border-slate-800/30 hover:bg-white/3 transition-all ${!zone.active ? "opacity-50" : ""}`}
                    style={{ gridTemplateColumns: "1fr 100px 110px 180px 120px" }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ShieldAlert className="h-3.5 w-3.5 flex-shrink-0" style={{ color: zone.active ? lc.color : "#475569" }} />
                      <span className="font-medium text-sm text-slate-200 truncate">{zone.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider" style={MONO}>{zone.type}</div>
                    <div>
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ ...MONO, color: lc.color, border: `1px solid ${lc.border}` }}>
                        {zone.level}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500" style={MONO}>
                      {zone.centerLat.toFixed(4)}, {zone.centerLng.toFixed(4)}<br />
                      <span className="text-slate-600">R: {zone.radiusKm}km</span>
                    </div>
                    {/* Button toggle instead of slider */}
                    <div className="flex justify-end">
                      <button
                        onClick={() => toggleActive(zone.id, zone.active)}
                        disabled={updateZone.isPending}
                        data-testid={`toggle-zone-${zone.id}`}
                        className="px-3 py-1 text-[10px] tracking-[0.15em] uppercase font-bold border transition-all disabled:opacity-40"
                        style={{
                          ...MONO,
                          color: zone.active ? "#ef4444" : "#64748b",
                          borderColor: zone.active ? "rgba(239,68,68,0.4)" : "rgba(100,116,139,0.3)",
                          background: zone.active ? "rgba(239,68,68,0.08)" : "transparent",
                        }}
                      >
                        {zone.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </div>
                );
              })
            : (
              <div className="py-16 text-center text-xs text-slate-600" style={MONO}>
                No hazard zones declared
              </div>
            )
        }
      </div>
    </div>
  );
}
