"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Video,
  Image as ImageIcon,
  Activity,
  ArrowRight,
  TrendingUp,
  Clock,
  Layers,
  Lock,
  Sparkles,
  Award,
  Zap,
  BarChart3,
  FileCheck2,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { getSystemHealth, getHistorySummary, getAvailableModels } from "@/lib/api";
import { SystemHealth, HistorySummary, ModelsListResponse } from "@/lib/types";

export default function DashboardPage() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [summary, setSummary] = useState<HistorySummary | null>(null);
  const [models, setModels] = useState<ModelsListResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [h, s, m] = await Promise.all([
          getSystemHealth().catch(() => null),
          getHistorySummary().catch(() => null),
          getAvailableModels().catch(() => null),
        ]);
        setHealth(h);
        setSummary(s);
        setModels(m);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalScans = summary?.total_scans ?? 0;
  const realCount = summary?.real_verified ?? 0;
  const fakeCount = summary?.synthetic_detected ?? 0;
  const onChainCount = summary?.blockchain_registrations ?? health?.blockchain_status.total_registrations ?? 0;

  const evalMetrics = models?.evaluation_metrics;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header & Status Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-cyan-950 border border-cyan-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-cyan-400">
              OPERATIONS COMMAND CENTER
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs font-mono text-slate-400">Real vs Fake Forensics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            Forensic Intelligence Dashboard
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/detect/image"
            className="rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-bold text-white transition-all shadow-lg shadow-cyan-950 flex items-center space-x-1.5"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Detect Image</span>
          </Link>
          <Link
            href="/video-detection"
            className="rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-bold text-white transition-all shadow-lg shadow-blue-950 flex items-center space-x-1.5"
          >
            <Video className="h-3.5 w-3.5" />
            <span>Detect Video</span>
          </Link>
        </div>
      </div>

      {/* 4 PRIMARY METRIC CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Scans */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-slate-400">TOTAL SCANS</span>
            <Activity className="h-5 w-5 text-cyan-400" />
          </div>
          <p className="text-3xl font-black text-white font-mono">{totalScans}</p>
          <p className="text-[11px] text-slate-400">
            {summary?.image_scans ?? 0} Images • {summary?.video_scans ?? 0} Videos analyzed
          </p>
        </div>

        {/* Real / Genuine Detected */}
        <div className="rounded-3xl border border-emerald-900/40 bg-slate-900/60 p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-emerald-400">REAL / GENUINE</span>
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="text-3xl font-black text-white font-mono">{realCount}</p>
          <p className="text-[11px] text-emerald-400/90 font-mono">
            {totalScans > 0 ? `${Math.round((realCount / totalScans) * 100)}% of total volume` : "0% volume"}
          </p>
        </div>

        {/* Fake / Synthetic Detected */}
        <div className="rounded-3xl border border-rose-900/40 bg-slate-900/60 p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-rose-400">FAKE / SYNTHETIC</span>
            <ShieldAlert className="h-5 w-5 text-rose-400" />
          </div>
          <p className="text-3xl font-black text-white font-mono">{fakeCount}</p>
          <p className="text-[11px] text-rose-400/90 font-mono">
            {summary?.synthetic_rate ?? 0}% Synthetic rate flagged
          </p>
        </div>

        {/* On-Chain Ledger Height */}
        <div className="rounded-3xl border border-indigo-900/40 bg-slate-900/60 p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-indigo-400">ON-CHAIN LEDGER</span>
            <Lock className="h-5 w-5 text-indigo-400" />
          </div>
          <p className="text-3xl font-black text-white font-mono">{onChainCount}</p>
          <p className="text-[11px] text-indigo-400/90 font-mono">
            Block #{health?.blockchain_status.block_height ?? onChainCount} Confirmed
          </p>
        </div>
      </div>

      {/* MODEL EVALUATION BENCHMARK METRICS */}
      {evalMetrics && (
        <div className="rounded-3xl border border-cyan-900/40 bg-slate-900/70 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Cpu className="h-5 w-5 text-cyan-400" />
              <h2 className="text-base font-bold text-white font-mono">
                Active DNN Evaluation Metrics (Held-out Test Split)
              </h2>
            </div>
            <span className="rounded-full bg-cyan-950 border border-cyan-800/60 px-3 py-0.5 text-[10px] font-mono text-cyan-300 font-bold">
              MobileNetV3 Transfer Learning
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-xs">
            <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 space-y-1 text-center">
              <span className="text-slate-400 text-[10px] uppercase">Accuracy</span>
              <p className="text-2xl font-bold text-white">{(evalMetrics.accuracy * 100).toFixed(1)}%</p>
            </div>
            <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 space-y-1 text-center">
              <span className="text-slate-400 text-[10px] uppercase">Precision</span>
              <p className="text-2xl font-bold text-cyan-400">{(evalMetrics.precision * 100).toFixed(1)}%</p>
            </div>
            <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 space-y-1 text-center">
              <span className="text-slate-400 text-[10px] uppercase">Recall</span>
              <p className="text-2xl font-bold text-blue-400">{(evalMetrics.recall * 100).toFixed(1)}%</p>
            </div>
            <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 space-y-1 text-center">
              <span className="text-slate-400 text-[10px] uppercase">F1-Score</span>
              <p className="text-2xl font-bold text-indigo-400">{(evalMetrics.f1_score * 100).toFixed(1)}%</p>
            </div>
            <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 space-y-1 text-center">
              <span className="text-slate-400 text-[10px] uppercase">ROC-AUC</span>
              <p className="text-2xl font-bold text-emerald-400">{evalMetrics.roc_auc.toFixed(4)}</p>
            </div>
          </div>

          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-400 flex items-start space-x-2">
            <span className="text-cyan-400 font-bold shrink-0">Dataset Notice:</span>
            <span>{evalMetrics.transparency_notice} ({evalMetrics.test_samples} test samples).</span>
          </div>
        </div>
      )}

      {/* QUICK WORKFLOW LAUNCHPAD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        <Link
          href="/detect/image"
          className="group rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-3 hover:border-cyan-500/50 transition-all"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 group-hover:scale-110 transition-all">
            <ImageIcon className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-white">Objective 1: Image Detection</h3>
          <p className="text-slate-400 text-[11px]">
            Upload image, normalize into standard JPEG, and classify as REAL or FAKE via deep CNN.
          </p>
        </Link>

        <Link
          href="/video-detection"
          className="group rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-3 hover:border-blue-500/50 transition-all"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 group-hover:scale-110 transition-all">
            <Video className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-white">Objective 3: Minimum-Frame Video</h3>
          <p className="text-slate-400 text-[11px]">
            Extract distributed N=5 keyframes to detect temporal manipulation with minimum latency.
          </p>
        </Link>

        <Link
          href="/register"
          className="group rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-3 hover:border-indigo-500/50 transition-all"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 group-hover:scale-110 transition-all">
            <Lock className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-white">Objective 2: Blockchain Provenance</h3>
          <p className="text-slate-400 text-[11px]">
            Mint immutable SHA-256 block registration for original master video authentication.
          </p>
        </Link>
      </div>
    </div>
  );
}
