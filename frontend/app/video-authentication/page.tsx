"use client";

import Link from "next/link";
import {
  Lock,
  Award,
  Search,
  ShieldCheck,
  Database,
  ArrowRight,
  Sparkles,
  FileCheck2,
  Cpu,
  Layers
} from "lucide-react";

export default function VideoAuthenticationHubPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-10">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <span className="rounded bg-indigo-950 border border-indigo-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-indigo-400">
            CRYPTOGRAPHIC PROVENANCE
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-xs font-mono text-slate-400">EVM Ledger Hub</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mt-1">
          Video Authentication & Blockchain Registry
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed max-w-3xl">
          Preserve the mathematical integrity of master video assets. Use the decentralized ledger simulator to mint verifiable provenance certificates or perform live forensic tamper checks.
        </p>
      </div>

      {/* Dual Gateway Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gateway 1: Register */}
        <div className="rounded-3xl border border-indigo-900/50 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/40 p-8 shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-indigo-400 font-bold tracking-wider">
                STEP 1 • MASTER REGISTRATION
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">Register Original Video</h2>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Upload untouched master media. Computes streaming SHA-256 and keyframe Merkle trees to mint an on-chain timestamped block and issue a downloadable Certificate of Authenticity.
            </p>
          </div>

          <Link
            href="/register"
            className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-950 transition-all hover:scale-[1.02] active:scale-95"
          >
            <span>Proceed to Video Registration</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Gateway 2: Verify */}
        <div className="rounded-3xl border border-cyan-900/50 bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/40 p-8 shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
              <Search className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold tracking-wider">
                STEP 2 • LIVE INTEGRITY AUDIT
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">Verify Video Integrity</h2>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Upload candidate evidence or media files to audit against all registered blocks. Instant feedback categorizes media into <strong>AUTHENTIC</strong>, <strong>TAMPERED</strong>, or <strong>UNKNOWN</strong>.
            </p>
          </div>

          <Link
            href="/verify"
            className="flex items-center justify-center space-x-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-950 transition-all hover:scale-[1.02] active:scale-95"
          >
            <span>Proceed to Video Verification</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* How Provenance Works Technical Section */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 space-y-4 font-mono text-xs">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <Database className="h-4 w-4 text-indigo-400" />
          <span>Blockchain Verification Mechanics</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
            <strong className="text-slate-200 block">1. Bit-Level Invariance</strong>
            <p className="text-[11px] text-slate-400">
              Preserves the original video byte stream so any modification produces an entirely different SHA-256 hash.
            </p>
          </div>
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
            <strong className="text-slate-200 block">2. Merkle Root Trees</strong>
            <p className="text-[11px] text-slate-400">
              Aggregates keyframe hashes into a binary root for granular inclusion proofs.
            </p>
          </div>
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
            <strong className="text-slate-200 block">3. Parent Linkage</strong>
            <p className="text-[11px] text-slate-400">
              Block hashes chain sequentially, preventing timestamp back-dating or revisionism.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
