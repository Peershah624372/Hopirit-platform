import { useLogin } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { HopiritLogo } from "@/components/logo";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

const LIVE_EVENTS = [
  { type: "CRITICAL", msg: "Structure fire reported — Downtown District", color: "#ef4444" },
  { type: "AGENT", msg: "Triage Agent processed 3 incidents — priority updated", color: "#3b82f6" },
  { type: "HIGH", msg: "Flash flood warning — Zone 7 activated", color: "#f97316" },
  { type: "AGENT", msg: "Resource Dispatch Agent deployed Engine-42", color: "#3b82f6" },
  { type: "ALERT", msg: "Seismic event detected — 4.1 magnitude NW sector", color: "#eab308" },
  { type: "AGENT", msg: "Pattern Recognition Agent flagged cluster activity", color: "#3b82f6" },
  { type: "MEDIUM", msg: "Chemical spill reported — Industrial Zone B", color: "#eab308" },
  { type: "AGENT", msg: "Communication Agent broadcast evacuation alert", color: "#3b82f6" },
];

const STATS = [
  { label: "Active Incidents", value: "4" },
  { label: "Agents Online", value: "7/7" },
  { label: "Zones Active", value: "4" },
  { label: "Uptime", value: "99.9%" },
];

function GridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Animated grid lines */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#DC2626" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Corner decorations */}
      <div className="absolute top-6 left-6 w-16 h-16 border-l border-t border-red-600/30" />
      <div className="absolute top-6 right-6 w-16 h-16 border-r border-t border-red-600/30" />
      <div className="absolute bottom-6 left-6 w-16 h-16 border-l border-b border-red-600/30" />
      <div className="absolute bottom-6 right-6 w-16 h-16 border-r border-b border-red-600/30" />

      {/* Scanning line */}
      <div
        className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-600/20 to-transparent"
        style={{ animation: "scan 8s linear infinite", top: 0 }}
      />
      <style>{`
        @keyframes scan {
          0% { top: -2px; opacity: 0; }
          5% { opacity: 1; }
          95% { opacity: 1; }
          100% { top: 100vh; opacity: 0; }
        }
      `}</style>

      {/* Glowing orbs */}
      <div
        className="absolute rounded-full opacity-[0.06]"
        style={{
          width: 600, height: 600,
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(circle, #DC2626 0%, transparent 70%)",
        }}
      />
    </div>
  );
}

function LiveFeed() {
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrent(c => (c + 1) % LIVE_EVENTS.length);
        setVisible(true);
      }, 400);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const event = LIVE_EVENTS[current];

  return (
    <div
      className="flex items-center gap-3 px-4 py-2.5 border border-slate-700/40 max-w-2xl mx-auto"
      style={{
        background: "rgba(15,17,23,0.8)",
        fontFamily: "'Space Mono', monospace",
        transition: "opacity 0.3s",
        opacity: visible ? 1 : 0,
      }}
    >
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: event.color }} />
        <span className="text-[10px] font-bold tracking-[0.15em]" style={{ color: event.color }}>
          {event.type}
        </span>
      </div>
      <div className="w-px h-3 bg-slate-700" />
      <span className="text-[10px] text-slate-400 tracking-wider truncate">{event.msg}</span>
      <span className="text-[10px] text-slate-700 flex-shrink-0 ml-auto">
        {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </span>
    </div>
  );
}

function StatBar() {
  return (
    <div
      className="flex items-center gap-6 justify-center px-6 py-2"
      style={{ fontFamily: "'Space Mono', monospace" }}
    >
      {STATS.map((s, i) => (
        <div key={i} className="flex items-center gap-3">
          {i > 0 && <div className="w-px h-4 bg-slate-800" />}
          <div className="text-center">
            <div className="text-[10px] text-slate-600 uppercase tracking-[0.15em]">{s.label}</div>
            <div className="text-sm font-bold text-slate-300">{s.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const login = useLogin();
  const [mode, setMode] = useState<"portal" | "operator">("portal");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick(c => c + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: z.infer<typeof loginSchema>) => {
    login.mutate(
      { data },
      {
        onSuccess: () => setLocation("/"),
        onError: () => {
          toast({
            variant: "destructive",
            title: "Authentication Failed",
            description: "Invalid credentials.",
          });
        },
      }
    );
  };

  const prefill = (role: string) => {
    form.setValue("email", `${role}@hopirit.gov`);
    form.setValue("password", "password");
    setMode("operator");
  };

  return (
    <div
      className="min-h-screen relative flex flex-col items-center justify-center p-6 overflow-hidden"
      style={{ background: "#080a0f" }}
      data-testid="login-page"
    >
      <GridBackground />

      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center gap-6">
        {/* Live status bar - top */}
        <div className="w-full flex items-center justify-between px-1">
          <div className="flex items-center gap-2" style={{ fontFamily: "'Space Mono', monospace" }}>
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] tracking-[0.2em] uppercase text-slate-500">Live Operations</span>
          </div>
          <div className="flex items-center gap-4" style={{ fontFamily: "'Space Mono', monospace" }}>
            <span className="text-[10px] text-slate-600 tracking-wider">
              {new Date().toUTCString().slice(0, 25)} UTC
            </span>
            <span className="text-[10px] text-slate-700">SYS:{tick % 2 === 0 ? "█" : "▌"}</span>
          </div>
        </div>

        {/* Logo */}
        <div className="text-center">
          <HopiritLogo size="lg" />
          <div
            className="mt-4 text-[10px] tracking-[0.3em] uppercase text-slate-500"
            style={{
              fontFamily: "'Space Mono', monospace",
              borderTop: "1px solid #1e2230",
              borderBottom: "1px solid #1e2230",
              padding: "8px 32px",
            }}
          >
            AI-Powered Disaster Coordination &amp; Response Platform
          </div>
        </div>

        {/* Live feed ticker */}
        <div className="w-full">
          <LiveFeed />
        </div>

        {/* Stats strip */}
        <StatBar />

        {/* Portal selection or login */}
        {mode === "portal" && (
          <div className="w-full grid grid-cols-2 gap-4 mt-2">
            {/* Citizen Portal */}
            <div
              className="border border-slate-700/50 p-7 flex flex-col items-center text-center relative overflow-hidden"
              style={{ background: "rgba(11,13,18,0.9)" }}
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-600/40 to-transparent" />
              <h2
                className="text-sm font-bold tracking-[0.2em] text-white uppercase mb-3"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                Citizen Portal
              </h2>
              <p
                className="text-[10px] tracking-wider text-slate-500 mb-7 leading-relaxed uppercase"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                Report incidents, track status, and request emergency assistance.
              </p>
              <button
                onClick={() => setLocation("/incidents/new")}
                data-testid="button-citizen-report"
                className="w-full py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold border border-slate-600 text-white hover:border-slate-400 hover:bg-white/5 transition-all"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                Report an Incident
              </button>
            </div>

            {/* Operator Portal */}
            <div
              className="border border-slate-700/50 p-7 flex flex-col items-center text-center relative overflow-hidden"
              style={{ background: "rgba(11,13,18,0.9)" }}
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-600/40 to-transparent" />
              <h2
                className="text-sm font-bold tracking-[0.2em] text-white uppercase mb-3"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                Operator Portal
              </h2>
              <p
                className="text-[10px] tracking-wider text-slate-500 mb-7 leading-relaxed uppercase"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                Mission control for verified emergency response operators. Requires clearance.
              </p>
              <button
                onClick={() => setMode("operator")}
                data-testid="button-operator-login"
                className="w-full py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold text-white transition-all hover:opacity-90"
                style={{ fontFamily: "'Space Mono', monospace", background: "#DC2626" }}
              >
                Command Center Login
              </button>
            </div>
          </div>
        )}

        {mode === "operator" && (
          <div className="w-full">
            <button
              onClick={() => setMode("portal")}
              className="mb-4 text-[10px] text-slate-600 hover:text-slate-400 tracking-widest uppercase flex items-center gap-2 transition-colors"
              style={{ fontFamily: "'Space Mono', monospace" }}
            >
              ← Back to Portals
            </button>
            <div
              className="border border-slate-700/50 p-7 relative overflow-hidden"
              style={{ background: "rgba(11,13,18,0.9)" }}
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-600/50 to-transparent" />
              <h2
                className="text-sm font-bold tracking-[0.2em] uppercase text-white mb-6"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                Command Center Authentication
              </h2>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder="operator@hopirit.gov"
                            {...field}
                            data-testid="input-email"
                            className="bg-transparent border-slate-700/60 text-white placeholder:text-slate-700 focus:border-red-600 rounded-none text-sm"
                            style={{ fontFamily: "'Space Mono', monospace" }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="••••••••••••"
                            {...field}
                            data-testid="input-password"
                            className="bg-transparent border-slate-700/60 text-white placeholder:text-slate-700 focus:border-red-600 rounded-none text-sm"
                            style={{ fontFamily: "'Space Mono', monospace" }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    disabled={login.isPending}
                    data-testid="button-login-submit"
                    className="w-full text-[10px] tracking-[0.2em] uppercase font-bold py-3 rounded-none border-0 hover:opacity-90"
                    style={{ fontFamily: "'Space Mono', monospace", background: "#DC2626" }}
                  >
                    {login.isPending ? "Authenticating..." : "Authenticate"}
                  </Button>
                </form>
              </Form>

              <div className="mt-5 pt-4 border-t border-slate-800">
                <p className="text-[10px] text-slate-700 tracking-wider uppercase text-center mb-3" style={{ fontFamily: "'Space Mono', monospace" }}>
                  Demo Access
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {["admin", "coordinator", "responder", "analyst"].map(role => (
                    <button
                      key={role}
                      onClick={() => prefill(role)}
                      className="text-[10px] px-3 py-1.5 border border-slate-800 text-slate-600 hover:text-slate-300 hover:border-slate-600 uppercase tracking-wider transition-all"
                      style={{ fontFamily: "'Space Mono', monospace" }}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom warning */}
        <div className="flex items-center gap-2 text-[10px] text-slate-700" style={{ fontFamily: "'Space Mono', monospace" }}>
          <div className="w-1 h-1 rounded-full bg-slate-700" />
          <span className="tracking-wider uppercase">Unauthorized access is prohibited — all sessions are monitored</span>
          <div className="w-1 h-1 rounded-full bg-slate-700" />
        </div>
      </div>
    </div>
  );
}
