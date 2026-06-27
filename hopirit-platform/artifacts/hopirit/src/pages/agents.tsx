import { useListAgents, useRunAgent, getListAgentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Activity, Play, CheckCircle2, XCircle, Clock, Cpu } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

const MONO = { fontFamily: "'Space Mono', monospace" };

const statusConfig: Record<string, { color: string; label: string; dot: string }> = {
  active:  { color: "#10b981", label: "ACTIVE",   dot: "bg-emerald-500" },
  idle:    { color: "#64748b", label: "IDLE",      dot: "bg-slate-500" },
  running: { color: "#3b82f6", label: "RUNNING",   dot: "bg-blue-500 animate-pulse" },
  error:   { color: "#ef4444", label: "ERROR",     dot: "bg-red-500" },
};

export default function Agents() {
  const queryClient = useQueryClient();
  const { data: agents, isLoading } = useListAgents();
  const runAgent = useRunAgent();
  const { toast } = useToast();

  const handleRun = (id: string, name: string) => {
    runAgent.mutate(
      { id, data: {} },
      {
        onSuccess: (result) => {
          toast({ title: `${name} completed`, description: result.message });
          queryClient.invalidateQueries({ queryKey: getListAgentsQueryKey() });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Agent failed to start" });
        },
      }
    );
  };

  const formatRun = (ts: string | null | undefined) => {
    if (!ts) return "Never";
    try {
      const diff = Date.now() - new Date(ts).getTime();
      const m = Math.floor(diff / 60000);
      if (m < 1) return "Just now";
      if (m < 60) return `${m}m ago`;
      const h = Math.floor(m / 60);
      return `${h}h ${m % 60}m ago`;
    } catch { return "—"; }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[0.15em] uppercase text-white" style={MONO}>
            AI Agents
          </h1>
          <p className="text-xs text-slate-500 mt-1 tracking-wider uppercase" style={MONO}>
            {agents?.length ?? 7} autonomous processing agents
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 border border-slate-800" style={{ background: "#0f1117" }}>
          <Cpu className="h-3 w-3 text-red-500" />
          <span className="text-[10px] tracking-[0.2em] uppercase text-slate-400" style={MONO}>
            {agents?.filter(a => a.status === "active").length ?? 7} / {agents?.length ?? 7} Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
        {isLoading
          ? [...Array(7)].map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-none" style={{ background: "#0f1117" }} />
            ))
          : agents?.map(agent => {
              const cfg = statusConfig[agent.status] ?? statusConfig.idle;
              const isRunning = agent.status === "running";
              return (
                <div
                  key={agent.id}
                  data-testid={`agent-card-${agent.id}`}
                  className="border border-slate-800/60 flex flex-col"
                  style={{ background: "#0f1117" }}
                >
                  {/* Header */}
                  <div className="px-5 pt-5 pb-4 border-b border-slate-800/40 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold tracking-[0.1em] uppercase text-white truncate" style={MONO}>
                        {agent.name}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                      <span className="text-[10px] tracking-[0.15em]" style={{ ...MONO, color: cfg.color }}>
                        {cfg.label}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="px-5 py-4 flex-1">
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">{agent.description}</p>
                    <div className="space-y-2 text-[10px] text-slate-600 border-t border-slate-800/40 pt-3" style={MONO}>
                      <div className="flex justify-between">
                        <span>LAST RUN</span>
                        <span className="text-slate-400">{formatRun(agent.lastRun)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>PROCESSED</span>
                        <span className="text-slate-400">{agent.incidentsProcessed ?? 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>ALERTS</span>
                        <span style={{ color: (agent.alertsGenerated ?? 0) > 0 ? "#DC2626" : "#64748b" }}>
                          {agent.alertsGenerated ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Last result */}
                  {agent.lastResult && (
                    <div className="px-5 pb-3">
                      <div
                        className="text-[10px] text-slate-500 leading-relaxed line-clamp-2 border border-slate-800/40 px-3 py-2"
                        style={{ ...MONO, background: "#080a0f" }}
                      >
                        {agent.lastResult}
                      </div>
                    </div>
                  )}

                  {/* Action */}
                  <div className="px-5 pb-5">
                    <button
                      data-testid={`button-run-${agent.id}`}
                      disabled={isRunning || runAgent.isPending}
                      onClick={() => handleRun(agent.id, agent.name)}
                      className="w-full py-2.5 text-[10px] tracking-[0.2em] uppercase font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40"
                      style={{
                        ...MONO,
                        background: isRunning ? "#1e2230" : "#DC2626",
                        color: "white",
                      }}
                    >
                      {isRunning ? (
                        <><Activity className="h-3 w-3 animate-pulse" /> Running...</>
                      ) : (
                        <><Play className="h-3 w-3" /> Run Agent</>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
      </div>
    </div>
  );
}
