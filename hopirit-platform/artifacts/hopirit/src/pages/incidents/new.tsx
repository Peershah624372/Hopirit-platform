import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateIncident } from "@workspace/api-client-react";
import { MapPin, UploadCloud, CheckCircle2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Form, FormControl, FormField, FormItem, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const MONO = { fontFamily: "'Space Mono', monospace" };

const incidentSchema = z.object({
  title: z.string().min(5, "Title too short").max(100),
  description: z.string().optional(),
  type: z.enum(["fire", "flood", "earthquake", "medical", "chemical", "infrastructure", "other"]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  lat: z.number({ required_error: "Location required — use GPS button" }),
  lng: z.number({ required_error: "Location required — use GPS button" }),
  address: z.string().min(1),
  reportedBy: z.string().min(1),
  affectedCount: z.coerce.number().min(0).optional(),
});

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-bold tracking-[0.25em] uppercase text-slate-500 mb-4 flex items-center gap-3" style={MONO}>
      {children}
      <div className="flex-1 h-px bg-slate-800" />
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[10px] tracking-[0.2em] uppercase text-slate-500 mb-1.5" style={MONO}>
      {children}
    </label>
  );
}

const inputCls = "w-full bg-transparent border border-slate-700/60 text-slate-200 text-sm px-3 py-2.5 focus:outline-none focus:border-red-600 transition-colors placeholder:text-slate-600";

export default function NewIncident() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createIncident = useCreateIncident();
  const [isLocating, setIsLocating] = useState(false);
  const [locationSet, setLocationSet] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const form = useForm<z.infer<typeof incidentSchema>>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      title: "", description: "", type: "other", severity: "low",
      address: "", reportedBy: "Civilian", affectedCount: 0,
    },
  });

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast({ variant: "destructive", title: "Geolocation not supported" });
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        form.setValue("lat", latitude);
        form.setValue("lng", longitude);
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          form.setValue("address", data?.display_name ?? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        } catch {
          form.setValue("address", `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        }
        setLocationSet(true);
        setIsLocating(false);
      },
      (err) => {
        toast({ variant: "destructive", title: "GPS failed", description: err.message });
        setIsLocating(false);
      }
    );
  };

  const handleFiles = (newFiles: File[]) => {
    setFiles(prev => [...prev, ...newFiles].slice(0, 5));
  };

  const removeFile = (i: number) => setFiles(prev => prev.filter((_, idx) => idx !== i));

  const onSubmit = (data: z.infer<typeof incidentSchema>) => {
    const mediaUrls = files.map(f => URL.createObjectURL(f));
    const mediaTypes = files.map(f => (f.type.startsWith("video") ? "video" : "photo"));
    createIncident.mutate(
      { data: { ...data, mediaUrls, mediaTypes } },
      {
        onSuccess: () => {
          toast({ title: "Incident submitted" });
          setLocation("/incidents");
        },
        onError: () => toast({ variant: "destructive", title: "Submission failed" }),
      }
    );
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-xl font-bold tracking-[0.15em] uppercase text-white" style={MONO}>
          Report Incident
        </h1>
        <p className="text-xs text-slate-500 mt-1 tracking-wider uppercase" style={MONO}>
          Emergency report form — all reports are reviewed within 5 minutes
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Incident Details */}
          <div>
            <SectionLabel>01 — Incident Details</SectionLabel>
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel>Short Title *</FieldLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Structure fire on 5th Avenue"
                        {...field}
                        data-testid="input-title"
                        className={inputCls}
                        style={{ borderRadius: 0 }}
                      />
                    </FormControl>
                    <FormMessage className="text-[10px] text-red-500 mt-1" style={MONO} />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel>Incident Type *</FieldLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger
                            data-testid="select-type"
                            className="bg-transparent border-slate-700/60 text-slate-200 rounded-none focus:ring-0 focus:border-red-600"
                            style={MONO}
                          >
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
                          {["fire","flood","earthquake","medical","chemical","infrastructure","other"].map(t => (
                            <SelectItem key={t} value={t} className="text-slate-200 capitalize" style={MONO}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="severity"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel>Severity *</FieldLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger
                            data-testid="select-severity"
                            className="bg-transparent border-slate-700/60 text-slate-200 rounded-none focus:ring-0 focus:border-red-600"
                            style={MONO}
                          >
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
                          {["low","medium","high","critical"].map(s => (
                            <SelectItem key={s} value={s} className="text-slate-200 capitalize" style={MONO}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel>Description (optional)</FieldLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe what you see — hazards, number of people, any dangers..."
                        {...field}
                        data-testid="textarea-description"
                        className={`${inputCls} h-24 resize-none`}
                        style={{ borderRadius: 0 }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <SectionLabel>02 — Location (GPS)</SectionLabel>
            <div className="space-y-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={isLocating}
                  data-testid="button-gps"
                  className="flex items-center gap-2 px-4 py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white transition-all disabled:opacity-50 flex-shrink-0"
                  style={{ ...MONO, background: locationSet ? "#10b981" : "#DC2626" }}
                >
                  {locationSet ? (
                    <><CheckCircle2 className="h-3 w-3" /> Located</>
                  ) : isLocating ? (
                    <><MapPin className="h-3 w-3 animate-pulse" /> Locating...</>
                  ) : (
                    <><MapPin className="h-3 w-3" /> Use My GPS</>
                  )}
                </button>
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input
                          readOnly
                          placeholder="Press GPS button — address auto-fills"
                          {...field}
                          data-testid="input-address"
                          className={`${inputCls} cursor-default`}
                          style={{ borderRadius: 0 }}
                        />
                      </FormControl>
                      <FormMessage className="text-[10px] text-red-500 mt-1" style={MONO} />
                    </FormItem>
                  )}
                />
              </div>
              {!locationSet && form.formState.isSubmitted && (
                <p className="text-[10px] text-red-500 tracking-wider" style={MONO}>
                  Location required — tap the GPS button above
                </p>
              )}
              {locationSet && (
                <p className="text-[10px] text-emerald-500 tracking-wider" style={MONO}>
                  GPS coordinates captured — your location is set
                </p>
              )}
            </div>
          </div>

          {/* Media */}
          <div>
            <SectionLabel>03 — Media Evidence (optional)</SectionLabel>
            <div
              className={`border-2 border-dashed p-8 flex flex-col items-center justify-center transition-all relative ${
                dragOver ? "border-red-500 bg-red-500/5" : "border-slate-700/60 hover:border-slate-600"
              }`}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => {
                e.preventDefault();
                setDragOver(false);
                handleFiles(Array.from(e.dataTransfer.files));
              }}
            >
              <UploadCloud className="h-8 w-8 mb-3 text-slate-600" />
              <p className="text-xs text-slate-400 text-center" style={MONO}>
                Drag photos or videos here
              </p>
              <p className="text-[10px] text-slate-600 mt-1 text-center" style={MONO}>
                Or click to browse — supports images &amp; video clips (max 5 files)
              </p>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                data-testid="input-media"
                onChange={e => { if (e.target.files) handleFiles(Array.from(e.target.files)); }}
              />
            </div>
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 border border-slate-800/60 text-[10px] text-slate-400"
                    style={{ ...MONO, background: "#080a0f" }}
                  >
                    <span className="truncate">{f.type.startsWith("video") ? "VIDEO" : "PHOTO"} — {f.name}</span>
                    <button type="button" onClick={() => removeFile(i)} className="ml-2 text-slate-600 hover:text-red-500">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reporter */}
          <div>
            <SectionLabel>04 — Reporter Info</SectionLabel>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="reportedBy"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel>Your Name / ID *</FieldLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="input-reported-by"
                        className={inputCls}
                        style={{ borderRadius: 0 }}
                      />
                    </FormControl>
                    <FormMessage className="text-[10px] text-red-500 mt-1" style={MONO} />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="affectedCount"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel>Estimated People Affected</FieldLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        {...field}
                        data-testid="input-affected"
                        className={inputCls}
                        style={{ borderRadius: 0 }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-2 border-t border-slate-800/60">
            <button
              type="button"
              onClick={() => setLocation("/incidents")}
              className="px-6 py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold border border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500 transition-all"
              style={MONO}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createIncident.isPending}
              data-testid="button-submit"
              className="px-8 py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white disabled:opacity-50 transition-all"
              style={{ ...MONO, background: "#DC2626" }}
            >
              {createIncident.isPending ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
}
