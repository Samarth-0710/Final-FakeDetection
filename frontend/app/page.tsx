"use client";

import Link from "next/link";
import {
  ShieldCheck,
  Cpu,
  Video,
  Lock,
  Sparkles,
  ArrowRight,
  Database,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Search,
  Eye,
  FileCheck2,
  Terminal,
  Activity,
  Zap,
  BarChart3,
  Globe,
  Award,
  HelpCircle,
  FileCode2,
  Check
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-black">
      {/* Background Ambience & Glows */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-gradient-to-tr from-cyan-600/15 via-blue-600/10 to-indigo-600/15 blur-3xl" />
      <div className="pointer-events-none absolute top-[700px] -right-40 h-[500px] w-[600px] rounded-full bg-cyan-600/10 blur-3xl" />
      <div className="pointer-events-none absolute top-[1600px] -left-40 h-[500px] w-[600px] rounded-full bg-blue-600/10 blur-3xl" />

      {/* ------------------------------------------------------------------ */}
      {/* HERO SECTION */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:pt-24 lg:pb-28">
        <div className="text-center">
          {/* Cyber Badge */}
          <div className="inline-flex items-center space-x-2 rounded-full border border-cyan-500/30 bg-cyan-950/60 px-4 py-1.5 text-xs font-mono text-cyan-300 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.2)]">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
            <span className="font-semibold uppercase tracking-wider">
              MULTI-MODAL FORENSICS & IMMUTABLE PROVENANCE
            </span>
          </div>

          {/* Main Title */}
          <h1 className="mt-6 text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.1]">
            Tamper-Proof Media Intelligence
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-3xl text-sm sm:text-lg text-slate-400 leading-relaxed font-sans">
            A state-of-the-art cybersecurity platform combining <strong>deep-learning synthetic media detection</strong>, <strong>universal JPEG normalization</strong>, <strong>minimum-frame video optimization</strong>, and <strong>blockchain cryptographic provenance</strong>.
          </p>

          {/* Primary Action Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-cyan-950/70 hover:from-cyan-400 hover:to-blue-500 transition-all hover:scale-105 active:scale-95"
            >
              <Cpu className="h-4 w-4" />
              <span>Analyze Media</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/register"
              className="flex items-center space-x-2 rounded-xl border border-slate-700 bg-slate-900/90 px-7 py-3.5 text-sm font-semibold text-slate-200 hover:border-cyan-500/50 hover:bg-slate-850 hover:text-white transition-all shadow-lg active:scale-95"
            >
              <Lock className="h-4 w-4 text-cyan-400" />
              <span>Authenticate Video</span>
            </Link>

            <Link
              href="/analysis"
              className="flex items-center space-x-2 rounded-xl border border-slate-800 bg-slate-950/80 px-6 py-3.5 text-sm font-semibold text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-all"
            >
              <BarChart3 className="h-4 w-4 text-indigo-400" />
              <span>N-Frame Benchmark</span>
            </Link>
          </div>
        </div>

        {/* Hero Interactive Showcase Card */}
        <div className="mt-16 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-400 font-bold">
                SYSTEM TELEMETRY ARCHITECTURE
              </span>
              <h3 className="text-xl font-black text-white mt-0.5">End-to-End Forensic Integrity Workflow</h3>
            </div>
            <div className="flex items-center space-x-3 text-xs font-mono">
              <span className="flex items-center space-x-1 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>JPEG Normalized</span>
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center space-x-1 text-cyan-400">
                <Lock className="h-3.5 w-3.5" />
                <span>SHA-256 Stamped</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="rounded-2xl bg-slate-950/80 p-5 border border-slate-800/80 space-y-2">
              <span className="rounded bg-cyan-950 border border-cyan-800/50 px-2 py-0.5 text-[10px] font-mono text-cyan-300 font-bold">
                01. INGESTION
              </span>
              <h4 className="text-sm font-bold text-white">Universal Upload</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Accepts PNG, WEBP, JPG, MP4, MOV, and AVI without altering raw video bytes.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-950/80 p-5 border border-slate-800/80 space-y-2">
              <span className="rounded bg-blue-950 border border-blue-800/50 px-2 py-0.5 text-[10px] font-mono text-blue-300 font-bold">
                02. NORMALIZATION
              </span>
              <h4 className="text-sm font-bold text-white">JPEG Standardization</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Flattens color spaces, neutralizes container noise, and encodes to standard baseline JPEG.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-950/80 p-5 border border-slate-800/80 space-y-2">
              <span className="rounded bg-indigo-950 border border-indigo-800/50 px-2 py-0.5 text-[10px] font-mono text-indigo-300 font-bold">
                03. DETECTION
              </span>
              <h4 className="text-sm font-bold text-white">Multi-Layered AI</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Error Level Analysis (ELA), 2D Fourier Spectrograms, and Deep Residual CNN inference.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-950/80 p-5 border border-slate-800/80 space-y-2">
              <span className="rounded bg-purple-950 border border-purple-800/50 px-2 py-0.5 text-[10px] font-mono text-purple-300 font-bold">
                04. PROVENANCE
              </span>
              <h4 className="text-sm font-bold text-white">Blockchain Ledger</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Mints immutable block transactions and issues verifiable JSON-LD Certificates of Authenticity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 1: THE PROBLEM */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 border-t border-slate-800/80">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-4">
            <span className="font-mono text-xs font-bold uppercase text-rose-400 tracking-wider">
              01 • THREAT VECTORS & CHALLENGES
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              The Erosion of Trust in Digital Media
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Generative diffusion models, GANs, and deepfake face-swapping engines can synthesize hyper-realistic misinformation in seconds. Traditional metadata such as EXIF tags are effortlessly stripped or forged.
            </p>
            <div className="space-y-3 pt-2 font-mono text-xs text-slate-300">
              <div className="flex items-start space-x-2.5">
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span><strong>Format Perturbations:</strong> Neural networks fail when images contain non-standard compression artifacts.</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span><strong>Heavy Video Latency:</strong> Decoding 10,000 video frames creates massive bottlenecks in real-time screening.</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span><strong>Absence of Chain of Custody:</strong> No mathematical mechanism exists to prove a video was not spliced.</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-rose-900/40 bg-gradient-to-br from-slate-900 via-slate-950 to-rose-950/30 p-8 space-y-6">
            <h3 className="text-lg font-bold text-white">Forensic Vulnerability Matrix</h3>
            <div className="space-y-3 font-mono text-xs">
              <div className="rounded-xl bg-slate-950/80 p-3.5 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-300">FaceForensics++ Deepfake Infiltration</span>
                <span className="text-rose-400 font-bold">HIGH RISK</span>
              </div>
              <div className="rounded-xl bg-slate-950/80 p-3.5 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-300">EXIF Metadata Stripping</span>
                <span className="text-rose-400 font-bold">100% UNRELIABLE</span>
              </div>
              <div className="rounded-xl bg-slate-950/80 p-3.5 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-300">Uncompressed Stream Decoding Cost</span>
                <span className="text-amber-400 font-bold">O(N) COMPUTE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 2: THE SOLUTION */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 border-t border-slate-800/80">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="font-mono text-xs font-bold uppercase text-cyan-400 tracking-wider">
            02 • INTEGRATED DEFENSE ARCHITECTURE
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">
            The Three-Pillar Cyber-Forensics Solution
          </h2>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">
            Our platform merges computer vision normalization, minimum-frame temporal sampling, and decentralized cryptographic ledgers into an uncompromising verification chain.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl border border-cyan-900/50 bg-slate-900/70 p-6 space-y-4 hover:border-cyan-500/50 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Universal JPEG Normalization</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Standardizes arbitrary image formats into deterministic JPEG matrices (Quality: 92%), removing metadata noise and eliminating model hallucination.
            </p>
          </div>

          <div className="rounded-3xl border border-blue-900/50 bg-slate-900/70 p-6 space-y-4 hover:border-blue-500/50 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
              <Video className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Minimum-Frame Video Sampling</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Samples distributed keyframes (N = 1, 3, 5, 10), computes per-frame confidence, and measures temporal variance for ultra-fast, accurate verdicts.
            </p>
          </div>

          <div className="rounded-3xl border border-indigo-900/50 bg-slate-900/70 p-6 space-y-4 hover:border-indigo-500/50 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Cryptographic Blockchain Ledger</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Maintains an immutable append-only ledger with parent block hashes and keyframe Merkle trees for bit-level tamper verification.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 3: HOW IT WORKS */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 border-t border-slate-800/80">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="font-mono text-xs font-bold uppercase text-indigo-400 tracking-wider">
            03 • EXECUTION PIPELINE
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">
            Deterministic Verification Pipeline
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Image Flow */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Cpu className="h-5 w-5 text-cyan-400" />
              <span>Image Forensic Flow</span>
            </h3>
            <div className="space-y-2 font-mono text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-300">
                1. Upload Image (PNG, WEBP, JPG, TIFF)
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-cyan-900/60 text-cyan-300">
                2. Normalize to standard baseline JPEG (Q=92)
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-300">
                3. Run ELA, 2D FFT Spectrogram & Neural Network
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-emerald-900/60 text-emerald-300 font-bold">
                4. Output Certified Forensic Report + Heatmaps
              </div>
            </div>
          </div>

          {/* Video Flow */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Video className="h-5 w-5 text-blue-400" />
              <span>Video Forensics & Provenance Flow</span>
            </h3>
            <div className="space-y-2 font-mono text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-300">
                1. Upload Untouched Raw Video (MP4, MOV, AVI)
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-blue-900/60 text-blue-300">
                2. Compute Streaming SHA-256 on Original Bytes
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-indigo-900/60 text-indigo-300">
                3. Distributed Keyframe Sampling (N=5) → Convert to JPEGs
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-purple-900/60 text-purple-300 font-bold">
                4. Aggregate Frame Scores + Audit Blockchain Registry
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 4: AI DETECTION MECHANICS */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 border-t border-slate-800/80">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-4">
            <span className="font-mono text-xs font-bold uppercase text-cyan-400 tracking-wider">
              04 • EXPLAINABLE COMPUTER VISION
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              Multi-Spectral Forensic AI Engine
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              We eliminate black-box blind spots by combining explainable signal processing with deep convolutional representations.
            </p>
            <div className="space-y-3 font-mono text-xs text-slate-300">
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1">
                <strong className="text-cyan-400 block font-bold">Error Level Analysis (ELA):</strong>
                <span className="text-slate-400">Re-compresses images at 90% quality and computes pixel-level delta magnifications to highlight spliced boundaries.</span>
              </div>
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1">
                <strong className="text-blue-400 block font-bold">2D Fast Fourier Transform (FFT):</strong>
                <span className="text-slate-400">Measures high-frequency power spectrum azimuthal distributions to uncover GAN upsampling artifacts.</span>
              </div>
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1">
                <strong className="text-indigo-400 block font-bold">Deep Convolutional Network:</strong>
                <span className="text-slate-400">PyTorch residual network evaluating spatial anomalies with softmax classification probabilities.</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-cyan-900/40 bg-slate-900/80 p-6 sm:p-8 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-slate-400 uppercase text-[10px]">Forensic Feature Weights</span>
              <span className="text-cyan-400 font-bold">ENSEMBLE CONSENSUS</span>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                  <span>Error Level Analysis Anomaly</span>
                  <span className="text-cyan-400 font-bold">40% Weight</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: "40%" }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                  <span>2D Fourier Spectral Ratio</span>
                  <span className="text-blue-400 font-bold">35% Weight</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-blue-400 rounded-full" style={{ width: "35%" }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                  <span>Laplacian Edge Dispersion</span>
                  <span className="text-indigo-400 font-bold">25% Weight</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-indigo-400 rounded-full" style={{ width: "25%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 5: BLOCKCHAIN PROVENANCE */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 border-t border-slate-800/80">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="rounded-3xl border border-indigo-900/50 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/40 p-8 space-y-5 font-mono text-xs">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Award className="h-5 w-5 text-indigo-400" />
              <span className="font-bold text-white text-sm">Verifiable Credential Schema</span>
            </div>
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-[11px] text-slate-300">
              <div><span className="text-slate-500">Certificate ID:</span> <span className="text-indigo-300">CERT-0X7FF2B6A5EBDC1A</span></div>
              <div><span className="text-slate-500">Algorithm:</span> <span className="text-slate-200">SHA-256 / Binary Merkle Tree</span></div>
              <div><span className="text-slate-500">Ledger Status:</span> <span className="text-emerald-400 font-bold">CONFIRMED (Block #5)</span></div>
              <div><span className="text-slate-500">Tamper Status:</span> <span className="text-emerald-400 font-bold">AUTHENTIC_ORIGINAL</span></div>
            </div>
          </div>

          <div className="space-y-4">
            <span className="font-mono text-xs font-bold uppercase text-indigo-400 tracking-wider">
              05 • IMMUTABLE LEDGER
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              Cryptographic Video Authentication
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              When an original video is registered, its raw byte stream is hashed with SHA-256 and sealed into an append-only block ledger. Any candidate upload is evaluated to instantly classify into <strong>AUTHENTIC</strong>, <strong>TAMPERED</strong>, or <strong>UNKNOWN</strong>.
            </p>
            <div className="flex space-x-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center space-x-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-bold text-white transition-all shadow"
              >
                <span>Register Video</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/verify"
                className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-all"
              >
                <span>Verify Video</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 6: MINIMUM-FRAME OPTIMIZATION */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 border-t border-slate-800/80">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="font-mono text-xs font-bold uppercase text-cyan-400 tracking-wider">
            06 • PARETO EFFICIENCY BENCHMARK
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">
            Minimum-Frame Video Optimization
          </h2>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">
            By sampling an optimal distributed subset of frames (N = 1, 3, 5, 10), we achieve over 80% reduction in inference latency while preserving 95%+ of temporal manipulation detection.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-2">
            <span className="text-slate-400 text-[10px] uppercase">N = 1 Frame</span>
            <p className="text-2xl font-bold text-white">~12 ms</p>
            <p className="text-[11px] text-slate-400">Fast preview baseline</p>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-2">
            <span className="text-slate-400 text-[10px] uppercase">N = 3 Frames</span>
            <p className="text-2xl font-bold text-white">~25 ms</p>
            <p className="text-[11px] text-slate-400">Coarse interval sampling</p>
          </div>
          <div className="rounded-2xl bg-cyan-950/30 border border-cyan-500/40 p-5 space-y-2">
            <span className="text-cyan-400 text-[10px] uppercase font-bold">N = 5 Frames (Optimal)</span>
            <p className="text-2xl font-bold text-cyan-300">~47 ms</p>
            <p className="text-[11px] text-cyan-400 font-semibold">Pareto Optimal Frontier</p>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-2">
            <span className="text-slate-400 text-[10px] uppercase">N = 10 Frames</span>
            <p className="text-2xl font-bold text-white">~89 ms</p>
            <p className="text-[11px] text-slate-400">High-density deep audit</p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/analysis"
            className="inline-flex items-center space-x-2 text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300"
          >
            <span>Explore live N-Frame benchmark tradeoff matrix</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 7: TECHNOLOGY STACK */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 border-t border-slate-800/80">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="font-mono text-xs font-bold uppercase text-slate-400 tracking-wider">
            07 • SYSTEM SPECIFICATIONS
          </span>
          <h2 className="text-3xl font-black text-white mt-2">Enterprise-Grade Stack</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-center">
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
            <strong className="text-white block font-bold text-sm">Next.js 16</strong>
            <span className="text-slate-400 text-[11px]">App Router & React 19</span>
          </div>
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
            <strong className="text-white block font-bold text-sm">FastAPI & Python 3.12</strong>
            <span className="text-slate-400 text-[11px]">High-Throughput ASGI</span>
          </div>
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
            <strong className="text-white block font-bold text-sm">PyTorch & Torchvision</strong>
            <span className="text-slate-400 text-[11px]">MPS / CUDA Accelerated</span>
          </div>
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
            <strong className="text-white block font-bold text-sm">Solidity & Merkle</strong>
            <span className="text-slate-400 text-[11px]">EVM Provenance Contracts</span>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 8: DEMO & CALL TO ACTION */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 border-t border-slate-800/80">
        <div className="rounded-3xl border border-cyan-500/40 bg-gradient-to-br from-cyan-950/40 via-slate-950 to-blue-950/40 p-8 sm:p-12 text-center space-y-6 shadow-2xl">
          <h2 className="text-3xl sm:text-5xl font-black text-white">
            Ready to Verify Media Authenticity?
          </h2>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            Launch the forensic command center to detect synthetic artifacts, benchmark minimum-frame tradeoffs, or seal original videos on the blockchain ledger.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/detect/image"
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-cyan-950 hover:from-cyan-400 hover:to-blue-500 transition-all hover:scale-105 active:scale-95"
            >
              <Cpu className="h-4 w-4" />
              <span>Scan Image Forensics</span>
            </Link>
            <Link
              href="/video-detection"
              className="flex items-center space-x-2 rounded-xl border border-slate-700 bg-slate-900/90 px-8 py-3.5 text-sm font-bold text-slate-200 hover:border-cyan-500/50 hover:bg-slate-800 transition-all active:scale-95"
            >
              <Video className="h-4 w-4 text-cyan-400" />
              <span>Scan Video Forensics</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
