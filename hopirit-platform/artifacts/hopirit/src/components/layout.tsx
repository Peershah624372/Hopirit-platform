import { Link, useLocation } from "wouter";
import { HopiritLogo } from "@/components/logo";
import {
  LayoutDashboard,
  AlertTriangle,
  Map as MapIcon,
  Activity,
  Package,
  ShieldAlert,
  Users,
  LogOut,
  Radio,
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/incidents", label: "Incidents", icon: AlertTriangle },
    { href: "/map", label: "Live Map", icon: MapIcon },
    { href: "/agents", label: "AI Agents", icon: Activity },
    { href: "/resources", label: "Resources", icon: Package },
    { href: "/hazard-zones", label: "Hazard Zones", icon: ShieldAlert },
    { href: "/users", label: "Directory", icon: Users },
  ];

  return (
    <div
      className="fixed inset-y-0 left-0 w-60 flex flex-col border-r border-slate-800/60"
      style={{ background: "#080a0f" }}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-slate-800/60">
        <HopiritLogo size="sm" />
      </div>

      {/* Status bar */}
      <div className="px-5 py-3 border-b border-slate-800/60 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        <span
          className="text-[10px] tracking-[0.2em] uppercase text-slate-500"
          style={{ fontFamily: "'Space Mono', monospace" }}
        >
          System Active
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4">
        <div
          className="px-5 mb-3 text-[9px] tracking-[0.25em] text-slate-600 uppercase"
          style={{ fontFamily: "'Space Mono', monospace" }}
        >
          Command Center
        </div>
        <ul className="space-y-0.5 px-3">
          {navItems.map((item) => {
            const active = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`flex items-center gap-3 px-3 py-2.5 text-xs font-medium transition-all ${
                    active
                      ? "text-white border-l-2 border-red-500 pl-[10px] bg-white/5"
                      : "text-slate-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent pl-[10px]"
                  }`}
                  style={{ fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em" }}
                >
                  <item.icon className={`h-3.5 w-3.5 flex-shrink-0 ${active ? "text-red-500" : ""}`} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div
          className="px-5 mt-6 mb-3 text-[9px] tracking-[0.25em] text-slate-600 uppercase"
          style={{ fontFamily: "'Space Mono', monospace" }}
        >
          Quick Actions
        </div>
        <div className="px-3">
          <Link
            href="/incidents/new"
            data-testid="nav-report-incident"
            className="flex items-center justify-center gap-2 w-full py-2.5 text-[10px] tracking-[0.15em] uppercase font-bold text-white transition-colors"
            style={{ fontFamily: "'Space Mono', monospace", background: "#DC2626" }}
          >
            <Radio className="h-3 w-3" />
            Report Incident
          </Link>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800/60">
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded flex items-center justify-center text-[10px] font-bold text-white"
            style={{ background: "#DC2626", fontFamily: "'Space Mono', monospace" }}
          >
            CO
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-slate-300 truncate">Coordinator</div>
            <div className="text-[10px] text-slate-600 truncate" style={{ fontFamily: "'Space Mono', monospace" }}>
              Clearance: L3
            </div>
          </div>
          <Link href="/login" className="text-slate-600 hover:text-slate-400 transition-colors">
            <LogOut className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex" style={{ background: "#0b0d12" }}>
      <Sidebar />
      <main className="flex-1 ml-60 min-w-0 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
