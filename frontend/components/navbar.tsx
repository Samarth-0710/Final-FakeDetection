"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  Cpu,
  Video,
  Image,
  History,
  BookOpen,
  Activity,
  Lock,
  Award,
  Search,
  BarChart3
} from "lucide-react";
import { useEffect, useState } from "react";
import { getSystemHealth } from "@/lib/api";

export default function Navbar() {
  const pathname = usePathname();
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);
  const [modelType, setModelType] = useState<string>("");

  useEffect(() => {
    getSystemHealth()
      .then((data) => {
        setIsHealthy(data.status === "healthy");
        setModelType(data.is_demo_mode ? "Demo Mode" : "Neural Net");
      })
      .catch(() => setIsHealthy(false));
  }, []);

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: Activity },
    { href: "/detect/image", label: "Image Scan", icon: Image },
    { href: "/video-detection", label: "Video Forensics", icon: Video },
    { href: "/analysis", label: "N-Frame Analysis", icon: BarChart3 },
    { href: "/register", label: "Register", icon: Award },
    { href: "/verify", label: "Verify", icon: Search },
    { href: "/history", label: "Evidence Locker", icon: History },
    { href: "/about", label: "Methodology", icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)] group-hover:scale-105 transition-transform">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                TAMPERPROOF
              </span>
              <span className="rounded-md bg-cyan-950 border border-cyan-700/50 px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-cyan-400">
                AI / LEDGER
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">Media Authenticity & Deepfake Forensics</p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== "/" && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center space-x-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-slate-800/90 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Live System Status Pill & CTAs */}
        <div className="flex items-center space-x-3">
          <div className="hidden sm:flex items-center space-x-2 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs">
            <div
              className={`h-2 w-2 rounded-full ${
                isHealthy === true
                  ? "bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]"
                  : isHealthy === false
                  ? "bg-rose-500"
                  : "bg-amber-400 animate-ping"
              }`}
            />
            <span className="font-mono text-[11px] text-slate-300">
              {isHealthy === true ? (
                <span className="text-slate-300">
                  ONLINE <span className="text-cyan-400 font-semibold">({modelType || "PyTorch"})</span>
                </span>
              ) : isHealthy === false ? (
                <span className="text-rose-400">OFFLINE</span>
              ) : (
                "SYNCING..."
              )}
            </span>
          </div>

          <Link
            href="/video-detection"
            className="inline-flex items-center space-x-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-blue-950/50 hover:from-blue-500 hover:to-indigo-500 transition-all active:scale-95"
          >
            <Video className="h-3.5 w-3.5" />
            <span>Scan Video</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
