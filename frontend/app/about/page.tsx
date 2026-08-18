"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Cpu,
  Layers,
  Video,
  Lock,
  Code2,
  Database,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  FileCode,
  ShieldCheck,
  Zap,
  Info,
  Terminal,
  AlertTriangle
} from "lucide-react";

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-12 text-slate-200 font-sans">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <span className="rounded bg-cyan-950 border border-cyan-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-cyan-400">
            TECHNICAL SPECIFICATIONS & METHODOLOGY
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-xs font-mono text-slate-400">Objectives 1, 2, and 3</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mt-1">
          Forensic Methodology & System Architecture
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed max-w-3xl">
          Detailed technical reference describing deep-learning synthetic media detection (REAL vs FAKE), universal JPEG normalization, minimum-frame video sampling, and cryptographic blockchain provenance (AUTHENTIC vs TAMPERED vs UNKNOWN).
        </p>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 1: CORE ARCHITECTURAL PILLARS */}
      {/* ------------------------------------------------------------------ */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <Layers className="h-5 w-5 text-cyan-400" />
          <span>1. Two Complementary Forensic Mechanisms</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          {/* Pillar 1: AI Detection */}
          <div className="rounded-3xl border border-cyan-900/40 bg-slate-900/80 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-cyan-400 font-bold uppercase text-[11px]">Mechanism A • AI Synthetic Detection</span>
              <span className="rounded bg-cyan-950 px-2 py-0.5 text-[10px] text-cyan-300">Deep Learning</span>
            </div>
            <p className="text-slate-300 font-sans text-xs leading-relaxed">
              <strong>Core Question:</strong> &quot;Does this media appear genuine or synthetic/manipulated?&quot;
            </p>
            <div className="space-y-2">
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-slate-300">
                <strong>REAL / GENUINE:</strong> Classified as non-synthetic natural photographic media.
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-rose-900/60 text-rose-300">
                <strong>FAKE / SYNTHETIC:</strong> Classified as AI-generated, deepfake, or manipulated.
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-amber-900/60 text-amber-300">
                <strong>UNCERTAIN:</strong> Ambiguous features below confidence threshold (&lt;60%).
              </div>
            </div>
          </div>

          {/* Pillar 2: Blockchain Provenance */}
          <div className="rounded-3xl border border-indigo-900/40 bg-slate-900/80 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-indigo-400 font-bold uppercase text-[11px]">Mechanism B • Blockchain Provenance</span>
              <span className="rounded bg-indigo-950 px-2 py-0.5 text-[10px] text-indigo-300">Cryptographic</span>
            </div>
            <p className="text-slate-300 font-sans text-xs leading-relaxed">
              <strong>Core Question:</strong> &quot;Does this video exactly match a previously registered original master?&quot;
            </p>
            <div className="space-y-2">
              <div className="p-2.5 bg-slate-950 rounded-xl border border-emerald-900/60 text-emerald-300">
                <strong>AUTHENTIC:</strong> Candidate SHA-256 matches confirmed original block hash.
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-rose-900/60 text-rose-300">
                <strong>TAMPERED:</strong> Video title registered, but candidate byte hash differs.
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-slate-400">
                <strong>UNKNOWN:</strong> No registration record exists on the ledger.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 2: EXECUTION FLOWCHARTS */}
      {/* ------------------------------------------------------------------ */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <Cpu className="h-5 w-5 text-cyan-400" />
          <span>2. End-to-End Processing Pipelines</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          {/* Image Flow */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 space-y-3">
            <h3 className="text-sm font-bold text-cyan-400">Image Pipeline (Objective 1)</h3>
            <div className="space-y-2 text-slate-300">
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">1. Upload Image (PNG, WEBP, JPG, TIFF)</div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-cyan-900/60 text-cyan-300">2. Normalize to standard baseline JPEG (Q=92)</div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">3. MobileNetV3 Transfer Learning Model + ELA / FFT</div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-emerald-900/60 text-emerald-300 font-bold">4. Verdict: REAL vs FAKE vs UNCERTAIN</div>
            </div>
          </div>

          {/* Video Flow */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 space-y-3">
            <h3 className="text-sm font-bold text-blue-400">Video Pipeline (Objective 3)</h3>
            <div className="space-y-2 text-slate-300">
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">1. Upload Raw Video (MP4, MOV, AVI, WEBM)</div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-blue-900/60 text-blue-300">2. Compute Streaming SHA-256 on Raw Bytes</div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-indigo-900/60 text-indigo-300">3. Sample Distributed N Keyframes -&gt; JPEG Frames</div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-purple-900/60 text-purple-300 font-bold">4. Aggregate Frame Probabilities (Mean / Max / Vote)</div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 3: BENCHMARK DATASET REPLACEMENT GUIDE */}
      {/* ------------------------------------------------------------------ */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <Database className="h-5 w-5 text-indigo-400" />
          <span>3. Research Benchmark Datasets (FaceForensics++ & Celeb-DF)</span>
        </h2>

        <div className="rounded-3xl border border-indigo-900/40 bg-slate-900/80 p-6 space-y-4 font-mono text-xs">
          <p className="text-slate-300 font-sans text-xs leading-relaxed">
            The system is architected to seamlessly transition from the realistic prototype dataset to official benchmark datasets (FaceForensics++ c23/c40 and Celeb-DF v2) without changing the API or frontend contracts.
          </p>

          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3 text-[11px]">
            <span className="text-cyan-400 font-bold block">Dataset Training & Evaluation Command:</span>
            <pre className="text-slate-200 overflow-x-auto p-2 bg-slate-900 rounded-lg">
              {`# Step 1: Download FaceForensics++ or Celeb-DF sequences into data/
# Step 2: Run training and evaluation pipeline
python scripts/train_demo_model.py --data-dir data/faceforensics --epochs 20 --batch-size 32

# Output: Weights saved to ml/models/demo_model/model.pth with computed Accuracy, F1, ROC-AUC`}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
