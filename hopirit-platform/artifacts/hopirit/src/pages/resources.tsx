import { useState } from "react";
import { useListResources, useCreateResource, getListResourcesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Package, Truck, Stethoscope, Radio, Shield, Tent } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const MONO = { fontFamily: "'Space Mono', monospace" };

const resourceSchema = z.object({
  name: z.string().min(2),
  type: z.enum(["personnel", "vehicle", "medical", "equipment", "shelter", "communication"]),
  quantity: z.coerce.number().min(1),
  location: z.string().optional(),
  contact: z.string().optional(),
});

const typeIcon: Record<string, React.ReactNode> = {
  personnel:     <Shield className="h-3.5 w-3.5" style={{ color: "#3b82f6" }} />,
  vehicle:       <Truck className="h-3.5 w-3.5" style={{ color: "#64748b" }} />,
  medical:       <Stethoscope className="h-3.5 w-3.5" style={{ color: "#ef4444" }} />,
  communication: <Radio className="h-3.5 w-3.5" style={{ color: "#8b5cf6" }} />,
  shelter:       <Tent className="h-3.5 w-3.5" style={{ color: "#10b981" }} />,
  equipment:     <Package className="h-3.5 w-3.5" style={{ color: "#f97316" }} />,
};

const statusConfig: Record<string, { color: string; border: string }> = {
  available:   { color: "#10b981", border: "rgba(16,185,129,0.3)" },
  deployed:    { color: "#3b82f6", border: "rgba(59,130,246,0.3)" },
  unavailable: { color: "#64748b", border: "rgba(100,116,139,0.3)" },
};

const inputCls = "w-full bg-transparent border border-slate-700/60 text-slate-200 text-sm px-3 py-2.5 focus:outline-none focus:border-red-600 transition-colors placeholder:text-slate-600 rounded-none";

export default function Resources() {
  const { data: resources, isLoading } = useListResources();
  const createResource = useCreateResource();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof resourceSchema>>({
    resolver: zodResolver(resourceSchema),
    defaultValues: { name: "", type: "equipment", quantity: 1, location: "", contact: "" },
  });

  const onSubmit = (data: z.infer<typeof resourceSchema>) => {
    createResource.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Resource registered" });
        queryClient.invalidateQueries({ queryKey: getListResourcesQueryKey() });
        setOpen(false);
        form.reset();
      },
      onError: () => toast({ variant: "destructive", title: "Failed to register resource" }),
    });
  };

  const available = resources?.filter(r => r.status === "available").length ?? 0;
  const deployed = resources?.filter(r => r.status === "deployed").length ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[0.15em] uppercase text-white" style={MONO}>
            Resource Registry
          </h1>
          <p className="text-xs text-slate-500 mt-1 tracking-wider uppercase" style={MONO}>
            {available} available — {deployed} deployed
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button
              data-testid="button-add-resource"
              className="flex items-center gap-2 px-4 py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white"
              style={{ ...MONO, background: "#DC2626" }}
            >
              <Plus className="h-3 w-3" /> Add Resource
            </button>
          </DialogTrigger>
          <DialogContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
            <DialogHeader>
              <DialogTitle className="text-sm tracking-[0.15em] uppercase text-white" style={MONO}>
                Register Resource
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Name / Designation</label>
                    <FormControl><Input placeholder="Engine 42, MedKit A..." {...field} className={inputCls} /></FormControl>
                    <FormMessage className="text-[10px] text-red-500" style={MONO} />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-3">
                  <FormField control={form.control} name="type" render={({ field }) => (
                    <FormItem>
                      <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Category</label>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-transparent border-slate-700/60 text-slate-200 rounded-none" style={MONO}>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
                          {["personnel","vehicle","medical","equipment","shelter","communication"].map(t => (
                            <SelectItem key={t} value={t} className="text-slate-200 capitalize" style={MONO}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="quantity" render={({ field }) => (
                    <FormItem>
                      <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Quantity</label>
                      <FormControl><Input type="number" min="1" {...field} className={inputCls} /></FormControl>
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="location" render={({ field }) => (
                  <FormItem>
                    <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Base Location</label>
                    <FormControl><Input placeholder="Station 1, Warehouse B..." {...field} className={inputCls} /></FormControl>
                  </FormItem>
                )} />
                <button
                  type="submit"
                  disabled={createResource.isPending}
                  className="w-full py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white disabled:opacity-50"
                  style={{ ...MONO, background: "#DC2626" }}
                >
                  {createResource.isPending ? "Saving..." : "Register Resource"}
                </button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border border-slate-800/60 overflow-hidden" style={{ background: "#0f1117" }}>
        <div
          className="grid text-[10px] tracking-[0.15em] uppercase text-slate-600 border-b border-slate-800/60 px-5 py-3"
          style={{ ...MONO, gridTemplateColumns: "1fr 120px 110px 70px 1fr" }}
        >
          <div>Resource</div><div>Type</div><div>Status</div><div>Qty</div><div>Location</div>
        </div>
        {isLoading
          ? [...Array(6)].map((_, i) => (
              <div key={i} className="px-5 py-4 border-b border-slate-800/30 flex gap-6 animate-pulse">
                {[200, 80, 80, 40, 140].map((w, j) => (
                  <div key={j} className="h-3 rounded" style={{ width: w, background: "#1e2230", flexShrink: 0 }} />
                ))}
              </div>
            ))
          : resources?.length
            ? resources.map(r => {
                const sc = statusConfig[r.status] ?? statusConfig.unavailable;
                return (
                  <div
                    key={r.id}
                    data-testid={`row-resource-${r.id}`}
                    className="grid items-center px-5 py-3.5 border-b border-slate-800/30 hover:bg-white/3 transition-colors"
                    style={{ gridTemplateColumns: "1fr 120px 110px 70px 1fr" }}
                  >
                    <div className="font-medium text-sm text-slate-200">{r.name}</div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 uppercase tracking-wider" style={MONO}>
                      {typeIcon[r.type]}{r.type}
                    </div>
                    <div>
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ ...MONO, color: sc.color, border: `1px solid ${sc.border}` }}>
                        {r.status}
                      </span>
                    </div>
                    <div className="text-sm text-slate-300" style={MONO}>{r.quantity}</div>
                    <div className="text-xs text-slate-500 truncate">{r.location || "—"}</div>
                  </div>
                );
              })
            : (
              <div className="py-16 text-center text-xs text-slate-600" style={MONO}>
                No resources registered
              </div>
            )
        }
      </div>
    </div>
  );
}
