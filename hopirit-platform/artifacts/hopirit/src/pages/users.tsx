import { useState } from "react";
import { useListUsers, useCreateUser, getListUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Mail, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const MONO = { fontFamily: "'Space Mono', monospace" };

const userSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["admin", "coordinator", "responder", "analyst", "citizen"]),
  phone: z.string().optional(),
  department: z.string().optional(),
});

const roleConfig: Record<string, { color: string; border: string }> = {
  admin:       { color: "#8b5cf6", border: "rgba(139,92,246,0.3)" },
  coordinator: { color: "#3b82f6", border: "rgba(59,130,246,0.3)" },
  responder:   { color: "#10b981", border: "rgba(16,185,129,0.3)" },
  analyst:     { color: "#eab308", border: "rgba(234,179,8,0.3)" },
  citizen:     { color: "#64748b", border: "rgba(100,116,139,0.3)" },
};

const inputCls = "w-full bg-transparent border border-slate-700/60 text-slate-200 text-sm px-3 py-2.5 focus:outline-none focus:border-red-600 transition-colors placeholder:text-slate-600 rounded-none";

export default function Users() {
  const { data: users, isLoading } = useListUsers();
  const createUser = useCreateUser();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: { name: "", email: "", password: "", role: "responder", phone: "", department: "" },
  });

  const onSubmit = (data: z.infer<typeof userSchema>) => {
    createUser.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Personnel record created" });
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        setOpen(false);
        form.reset();
      },
      onError: () => toast({ variant: "destructive", title: "Failed to create user" }),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[0.15em] uppercase text-white" style={MONO}>
            Personnel Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1 tracking-wider uppercase" style={MONO}>
            {users?.length ?? "—"} registered personnel
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button
              data-testid="button-add-personnel"
              className="flex items-center gap-2 px-4 py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white"
              style={{ ...MONO, background: "#DC2626" }}
            >
              <Plus className="h-3 w-3" /> Add Personnel
            </button>
          </DialogTrigger>
          <DialogContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
            <DialogHeader>
              <DialogTitle className="text-sm tracking-[0.15em] uppercase text-white" style={MONO}>
                New Personnel Record
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                {(["name","email"] as const).map(name => (
                  <FormField key={name} control={form.control} name={name} render={({ field }) => (
                    <FormItem>
                      <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>
                        {name === "name" ? "Full Name" : "Email Address"}
                      </label>
                      <FormControl>
                        <Input
                          type={name === "email" ? "email" : "text"}
                          placeholder={name === "email" ? "john@hopirit.gov" : "John Doe"}
                          {...field}
                          className={inputCls}
                        />
                      </FormControl>
                      <FormMessage className="text-[10px] text-red-500" style={MONO} />
                    </FormItem>
                  )} />
                ))}
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Temporary Password</label>
                    <FormControl><Input type="password" {...field} className={inputCls} /></FormControl>
                    <FormMessage className="text-[10px] text-red-500" style={MONO} />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-3">
                  <FormField control={form.control} name="role" render={({ field }) => (
                    <FormItem>
                      <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Role</label>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-transparent border-slate-700/60 text-slate-200 rounded-none" style={MONO}>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent style={{ background: "#0f1117", border: "1px solid #1e2230" }}>
                          {["admin","coordinator","responder","analyst","citizen"].map(r => (
                            <SelectItem key={r} value={r} className="text-slate-200 capitalize" style={MONO}>{r}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="department" render={({ field }) => (
                    <FormItem>
                      <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Department</label>
                      <FormControl><Input placeholder="Fire Rescue..." {...field} className={inputCls} /></FormControl>
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <label className="text-[10px] tracking-[0.15em] uppercase text-slate-500 block mb-1.5" style={MONO}>Phone (optional)</label>
                    <FormControl><Input placeholder="+1..." {...field} className={inputCls} /></FormControl>
                  </FormItem>
                )} />
                <button
                  type="submit"
                  disabled={createUser.isPending}
                  className="w-full py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white disabled:opacity-50"
                  style={{ ...MONO, background: "#DC2626" }}
                >
                  {createUser.isPending ? "Creating..." : "Create Account"}
                </button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border border-slate-800/60 overflow-hidden" style={{ background: "#0f1117" }}>
        <div
          className="grid text-[10px] tracking-[0.15em] uppercase text-slate-600 border-b border-slate-800/60 px-5 py-3"
          style={{ ...MONO, gridTemplateColumns: "1fr 120px 180px 200px" }}
        >
          <div>Personnel</div><div>Role</div><div>Department</div><div>Contact</div>
        </div>
        {isLoading
          ? [...Array(5)].map((_, i) => (
              <div key={i} className="px-5 py-4 border-b border-slate-800/30 flex gap-6 animate-pulse">
                {[180, 90, 150, 180].map((w, j) => (
                  <div key={j} className="h-3 rounded" style={{ width: w, background: "#1e2230", flexShrink: 0 }} />
                ))}
              </div>
            ))
          : users?.length
            ? users.map(user => {
                const rc = roleConfig[user.role] ?? roleConfig.citizen;
                const initials = user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <div
                    key={user.id}
                    data-testid={`row-user-${user.id}`}
                    className="grid items-center px-5 py-3.5 border-b border-slate-800/30 hover:bg-white/3 transition-colors"
                    style={{ gridTemplateColumns: "1fr 120px 180px 200px" }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-7 h-7 rounded flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-white"
                        style={{ background: rc.color, fontFamily: "'Space Mono', monospace" }}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-sm text-slate-200 truncate">{user.name}</div>
                        <div className="text-[10px] text-slate-600" style={MONO}>USR-{String(user.id).padStart(4, "0")}</div>
                      </div>
                    </div>
                    <div>
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ ...MONO, color: rc.color, border: `1px solid ${rc.border}` }}>
                        {user.role}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">{user.department || "—"}</div>
                    <div className="space-y-0.5 text-[10px] text-slate-500" style={MONO}>
                      <div className="flex items-center gap-1.5 truncate">
                        <Mail className="h-2.5 w-2.5 flex-shrink-0" />
                        <span className="truncate">{user.email}</span>
                      </div>
                      {user.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-2.5 w-2.5 flex-shrink-0" />
                          {user.phone}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            : (
              <div className="py-16 text-center text-xs text-slate-600" style={MONO}>
                No personnel records
              </div>
            )
        }
      </div>
    </div>
  );
}
