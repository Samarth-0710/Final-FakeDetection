"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Cpu,
  Clock,
  Zap,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Layers,
  ArrowRight,
  Info,
  Film
} from "lucide-react";
import FileUpload from "@/components/file-upload";
import { runMinimumFrameExperiment } from "@/lib/api";
import { MinimumFrameExperimentResponse } from "@/lib/types";

export default function AnalysisBenchmarkPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<MinimumFrameExperimentResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRunExperiment = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await runMinimumFrameExperiment(selectedFile, "1,3,5,10", 92);
      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Experiment benchmark failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setResult(null);
    setErrorMsg(null);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <span className="rounded bg-cyan-950 border border-cyan-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-cyan-400">
            RESEARCH EXPERIMENT BENCHMARK
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-xs font-mono text-slate-400">Minimum-Frame Optimization</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
          Minimum-Frame Tradeoff Analysis
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Evaluates detection accuracy, execution latency, and computational energy across N = 1, 3, 5, and 10 normalized JPEG frames to identify the optimal Pareto frontier.
        </p>
      </div>

      {/* Upload & Trigger */}
      <div className="space-y-4">
        <FileUpload
          acceptType="video"
          selectedFile={selectedFile}
          onFileSelected={(file) => {
            setSelectedFile(file);
            setResult(null);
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
              onClick={handleRunExperiment}
              disabled={isLoading}
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-950 hover:from-cyan-400 hover:to-blue-500 transition-all disabled:opacity-50 active:scale-95"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Benchmarking N=1, 3, 5, 10 Configurations...</span>
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  <span>Run Comparative Benchmark (N=1, 3, 5, 10)</span>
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

      {/* Experiment Results */}
      {result && (
        <div className="space-y-6 pt-4 border-t border-slate-800">
          {/* Top Status & Disclaimer Banner */}
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs font-mono text-amber-300 flex items-start space-x-3">
            <Info className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-amber-200">Experimental Evaluation Notice</strong>
              <span>{result.disclaimer}</span>
            </div>
          </div>

          {/* Benchmark Comparison Table */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5 text-cyan-400" />
                  <span>Sampling Density Benchmark Matrix</span>
                </h3>
                <p className="text-[11px] font-mono text-slate-400">
                  Target Media: {result.file_name} ({result.duration_sec}s • {result.total_frames} total frames)
                </p>
              </div>

              <span className="rounded-full bg-cyan-950 border border-cyan-800 px-3 py-1 text-xs font-mono text-cyan-300 font-bold self-start sm:self-auto">
                Model: {result.model_name}
              </span>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="pb-3 pl-2">Sample Density (N)</th>
                    <th className="pb-3">Verdict</th>
                    <th className="pb-3">Confidence Score</th>
                    <th className="pb-3">Processing Latency</th>
                    <th className="pb-3">Relative Compute Cost</th>
                    <th className="pb-3">Suspicious Flags</th>
                    <th className="pb-3 pr-2 text-right">Temporal Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {result.benchmark_results.map((item) => (
                    <tr
                      key={item.frames_count}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        item.frames_count === 5 ? "bg-cyan-950/20 font-bold" : ""
                      }`}
                    >
                      <td className="py-3.5 pl-2 font-bold text-white">
                        <span className="rounded bg-slate-800 px-2 py-1 text-cyan-300">
                          N = {item.frames_count} {item.frames_count === 1 ? "Frame" : "Frames"}
                        </span>
                        {item.frames_count === 5 && (
                          <span className="ml-2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] px-1.5 py-0.5 border border-emerald-500/40">
                            OPTIMAL
                          </span>
                        )}
                      </td>

                      <td className="py-3.5">
                        {item.prediction === "fake" ? (
                          <span className="rounded bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 text-[10px] text-rose-400 font-bold">
                            FAKE
                          </span>
                        ) : item.prediction === "uncertain" ? (
                          <span className="rounded bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[10px] text-amber-400 font-bold">
                            UNCERTAIN
                          </span>
                        ) : (
                          <span className="rounded bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] text-emerald-400 font-bold">
                            REAL
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 text-slate-200 font-bold">
                        {Math.round(item.confidence * 100)}% ({Math.round(item.synthetic_probability * 100)}% synth)
                      </td>

                      <td className="py-3.5 font-bold text-cyan-400">
                        {item.processing_time_ms} ms
                      </td>

                      <td className="py-3.5 text-slate-300">
                        {item.computational_cost_units} Units
                      </td>

                      <td className="py-3.5 text-slate-300">
                        {item.suspicious_frames} / {item.frames_count}
                      </td>

                      <td className="py-3.5 pr-2 text-right text-slate-400">
                        {item.temporal_variance}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tradeoff Visualization Bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Latency Comparison */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
              <h4 className="text-xs font-bold text-white flex items-center space-x-1.5 font-mono">
                <Clock className="h-4 w-4 text-blue-400" />
                <span>Execution Latency by Frame Count (ms)</span>
              </h4>

              <div className="space-y-3 font-mono text-xs">
                {result.benchmark_results.map((item) => {
                  const maxLat = Math.max(...result.benchmark_results.map((b) => b.processing_time_ms)) || 1;
                  const barWidth = Math.max(10, Math.round((item.processing_time_ms / maxLat) * 100));

                  return (
                    <div key={item.frames_count}>
                      <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                        <span>N = {item.frames_count} Frames</span>
                        <span className="text-blue-400 font-bold">{item.processing_time_ms} ms</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-700"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Confidence vs Computational Cost */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
              <h4 className="text-xs font-bold text-white flex items-center space-x-1.5 font-mono">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <span>Confidence Stability Index (%)</span>
              </h4>

              <div className="space-y-3 font-mono text-xs">
                {result.benchmark_results.map((item) => {
                  const confPercent = Math.round(item.confidence * 100);
                  return (
                    <div key={item.frames_count}>
                      <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                        <span>N = {item.frames_count} Frames</span>
                        <span className="text-emerald-400 font-bold">{confPercent}% Conf</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
                          style={{ width: `${confPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pareto Frontier Recommendation */}
          <div className="rounded-2xl border border-cyan-800/40 bg-gradient-to-r from-cyan-950/40 to-slate-950 p-5 space-y-2">
            <span className="font-mono text-xs font-bold uppercase text-cyan-400 flex items-center space-x-1.5">
              <Sparkles className="h-4 w-4" />
              <span>Pareto Efficiency Conclusion</span>
            </span>
            <p className="text-xs text-slate-300 font-mono leading-relaxed">
              {result.optimal_recommendation}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex justify-center space-x-4 pt-4">
            <button
              onClick={handleReset}
              className="rounded-xl border border-slate-700 bg-slate-800 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-700 transition-all"
            >
              Benchmark Another Video
            </button>
            <Link
              href="/video-detection"
              className="inline-flex items-center space-x-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow hover:from-blue-500 hover:to-indigo-500 transition-all"
            >
              <span>Scan in Production Mode</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
