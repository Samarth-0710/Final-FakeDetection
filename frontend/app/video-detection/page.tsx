"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Video as VideoIcon,
  Film,
  Cpu,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Sliders,
  AlertCircle,
  Hash,
  FileText,
  Clock,
  Layers,
  BarChart3,
  Lock,
  ShieldCheck,
  Search,
  Award
} from "lucide-react";
import FileUpload from "@/components/file-upload";
import ConfidenceGauge from "@/components/confidence-gauge";
import FrameTimeline from "@/components/frame-timeline";
import { detectVideo, verifyVideo } from "@/lib/api";
import { VideoDetectionResponse, VideoVerificationResponse } from "@/lib/types";

export default function VideoDetectionPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sampleCount, setSampleCount] = useState<number>(5);
  const [aggregationMethod, setAggregationMethod] = useState<string>("mean");
  const [jpegQuality, setJpegQuality] = useState<number>(92);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<VideoDetectionResponse | null>(null);
  const [verifyResult, setVerifyResult] = useState<VideoVerificationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleScan = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const [detectData, authData] = await Promise.all([
        detectVideo(selectedFile, sampleCount, aggregationMethod, jpegQuality),
        verifyVideo(selectedFile).catch(() => null),
      ]);
      setResult(detectData);
      setVerifyResult(authData);
    } catch (err: any) {
      setErrorMsg(err.message || "Video analysis failed. Please check backend connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setResult(null);
    setVerifyResult(null);
    setErrorMsg(null);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-blue-950 border border-blue-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-blue-400">
              OBJECTIVES 2 & 3
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs font-mono text-slate-400">AI Detection + Blockchain Provenance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            Video Synthetic Detection & Authentication
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Determines whether an uploaded video is <strong>REAL</strong> or <strong>FAKE</strong> using minimum-frame DNN inference, while simultaneously auditing its SHA-256 byte integrity against the blockchain ledger.
          </p>
        </div>

        <Link
          href="/analysis"
          className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-slate-800 transition-all self-start sm:self-auto"
        >
          <BarChart3 className="h-4 w-4" />
          <span>N-Frame Benchmark Matrix</span>
        </Link>
      </div>

      {/* Sampling & Aggregation Controls */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Sample Count Quick Selector */}
          <div>
            <label className="text-xs font-mono text-slate-300 block mb-2 font-semibold">
              Frame Sampling Count (N):
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 3, 5, 10].map((n) => (
                <button
                  key={n}
                  onClick={() => setSampleCount(n)}
                  className={`rounded-xl py-2 text-xs font-mono font-bold border transition-all ${
                    sampleCount === n
                      ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-950"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  N = {n} {n === 5 ? "(Optimal)" : ""}
                </button>
              ))}
            </div>
            <p className="text-[10px] font-mono text-slate-500 mt-1.5">
              Distributed sampling across the entire video duration.
            </p>
          </div>

          {/* Aggregation Method Selector */}
          <div>
            <label className="text-xs font-mono text-slate-300 block mb-2 font-semibold">
              Score Aggregation Strategy:
            </label>
            <select
              value={aggregationMethod}
              onChange={(e) => setAggregationMethod(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none font-mono"
            >
              <option value="mean">Arithmetic Mean (Balanced Average)</option>
              <option value="maximum">Maximum Peak Anomaly (Sensitive)</option>
              <option value="majority_vote">Majority Voting (Consensus Threshold)</option>
            </select>
            <p className="text-[10px] font-mono text-slate-500 mt-1.5">
              Determines how frame-level probabilities are aggregated into the final video classification.
            </p>
          </div>
        </div>
      </div>

      {/* Video Upload Area */}
      <div className="space-y-4">
        <FileUpload
          acceptType="video"
          selectedFile={selectedFile}
          onFileSelected={(file) => {
            setSelectedFile(file);
            setResult(null);
            setVerifyResult(null);
          }}
          onClear={handleReset}
          isLoading={isLoading}
        />

        {selectedFile && !result && (
          <div className="flex justify-end space-x-3">
            <button
              onClick={handleReset}
              disabled={isLoading}
              className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-all disabled:opacity-50"
            >
              Clear
            </button>
            <button
              onClick={handleScan}
              disabled={isLoading}
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-950 hover:from-blue-500 hover:to-indigo-500 transition-all disabled:opacity-50 active:scale-95"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Extracting {sampleCount} Frames & Checking Ledger...</span>
                </>
              ) : (
                <>
                  <VideoIcon className="h-4 w-4" />
                  <span>Analyze {sampleCount} Frames & Check Blockchain</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300 flex items-start space-x-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Results Section */}
      {result && (
        <div className="space-y-8 pt-4 border-t border-slate-800">
          {/* Section Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-blue-400" />
              <span>Video Forensic & Provenance Report</span>
            </h2>
            <Link
              href={`/results/${result.id}`}
              className="inline-flex items-center space-x-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Full Audit Report</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* ------------------------------------------------------------- */}
          {/* SECTION A: AI SYNTHETIC MEDIA DETECTION RESULT */}
          {/* ------------------------------------------------------------- */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 font-mono text-xs font-bold text-cyan-400 uppercase">
              <Cpu className="h-4 w-4" />
              <span>Part A • Deep Neural Network Detection</span>
            </div>

            {/* AI Confidence Gauge */}
            <ConfidenceGauge
              prediction={result.prediction}
              confidence={result.confidence}
              syntheticProbability={result.fake_probability ?? result.synthetic_probability}
              realProbability={result.real_probability}
              modelName={result.model}
              modelType={result.model_type}
              isDemoMode={result.is_demo_mode}
              processingTimeMs={result.processing_time_ms}
            />

            {/* Video Container Telemetry Card */}
            <div className="rounded-2xl border border-blue-900/40 bg-slate-900/80 p-5 shadow-lg space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] uppercase text-slate-400 block">Resolution</span>
                  <span className="font-bold text-slate-200">{result.resolution}</span>
                </div>

                <div className="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] uppercase text-slate-400 block">Duration & FPS</span>
                  <span className="font-bold text-slate-200">
                    {result.duration_sec}s @ {result.fps} FPS
                  </span>
                </div>

                <div className="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] uppercase text-slate-400 block">Sample Density</span>
                  <span className="font-bold text-cyan-400">
                    {result.sample_frames_count} / {result.total_video_frames} Frames
                  </span>
                </div>

                <div className="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] uppercase text-slate-400 block">Aggregation Mode</span>
                  <span className="font-bold text-indigo-300 uppercase">{result.aggregation_method || "mean"}</span>
                </div>
              </div>
            </div>

            {/* Frame-by-Frame Timeline */}
            <FrameTimeline frames={result.frames} />
          </div>

          {/* ------------------------------------------------------------- */}
          {/* SECTION B: BLOCKCHAIN PROVENANCE & AUTHENTICATION RESULT */}
          {/* ------------------------------------------------------------- */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 font-mono text-xs font-bold text-indigo-400 uppercase">
              <Lock className="h-4 w-4" />
              <span>Part B • Cryptographic Blockchain Provenance</span>
            </div>

            {verifyResult && (
              <div className="rounded-2xl border border-indigo-900/50 bg-slate-900/90 p-5 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="h-4 w-4 text-indigo-400" />
                    <span className="font-bold text-white">Blockchain Ledger Status</span>
                  </div>

                  {verifyResult.status === "AUTHENTIC" && (
                    <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-[11px] text-emerald-400 font-bold">
                      ✓ AUTHENTIC ORIGINAL MASTER
                    </span>
                  )}
                  {verifyResult.status === "TAMPERED" && (
                    <span className="rounded-full bg-rose-500/10 border border-rose-500/30 px-3 py-1 text-[11px] text-rose-400 font-bold">
                      ⚠ TAMPERED (MODIFIED FILE)
                    </span>
                  )}
                  {verifyResult.status === "UNKNOWN" && (
                    <span className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-[11px] text-slate-400 font-bold">
                      ? UNKNOWN (UNREGISTERED)
                    </span>
                  )}
                </div>

                <p className="text-slate-300 text-xs">{verifyResult.message}</p>

                <div className="space-y-1.5 text-[11px] bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center space-x-2 truncate">
                    <Hash className="h-3 w-3 text-cyan-400 shrink-0" />
                    <span className="text-slate-400 shrink-0">Original Video SHA-256:</span>
                    <span className="truncate text-slate-300 select-all">{result.video_sha256}</span>
                  </div>
                  <div className="flex items-center space-x-2 truncate">
                    <Layers className="h-3 w-3 text-blue-400 shrink-0" />
                    <span className="text-slate-400 shrink-0">Keyframe Merkle Root:</span>
                    <span className="truncate text-slate-300 select-all">{result.merkle_root}</span>
                  </div>
                </div>

                {verifyResult.status === "UNKNOWN" && (
                  <div className="pt-2 flex justify-end">
                    <Link
                      href="/register"
                      className="inline-flex items-center space-x-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-bold text-white transition-all shadow"
                    >
                      <Award className="h-3 w-3" />
                      <span>Register this Master Copy on Blockchain</span>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Reset Button */}
          <div className="flex justify-center pt-4">
            <button
              onClick={handleReset}
              className="rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-850 px-6 py-2.5 text-xs font-bold text-white transition-all shadow"
            >
              Analyze Another Video
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
