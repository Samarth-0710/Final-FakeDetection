"use client";

import React from "react";
import { ShieldCheck, AlertTriangle, HelpCircle, CheckCircle2, Clock, Cpu, Sparkles } from "lucide-react";

interface ConfidenceGaugeProps {
  prediction: "real" | "fake" | "uncertain" | string;
  confidence: number;
  syntheticProbability?: number;
  realProbability?: number;
  modelName: string;
  modelType: string;
  isDemoMode: boolean;
  processingTimeMs: number;
}

export default function ConfidenceGauge({
  prediction,
  confidence,
  syntheticProbability,
  realProbability,
  modelName,
  modelType,
  isDemoMode,
  processingTimeMs,
}: ConfidenceGaugeProps) {
  const normPred = (prediction || "").toLowerCase();
  const isFake = normPred === "fake" || normPred === "synthetic";
  const isUncertain = normPred === "uncertain";
  const isReal = normPred === "real" || normPred === "genuine";

  const fakePct = Math.round(
    (syntheticProbability !== undefined ? syntheticProbability : (isFake ? confidence : 1.0 - confidence)) * 100
  );
  const realPct = Math.round(
    (realProbability !== undefined ? realProbability : (isReal ? confidence : 1.0 - confidence)) * 100
  );

  // SVG Circular Gauge properties
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const displayScore = isUncertain ? 50 : Math.round(confidence * 100);
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;

  let themeColor = "text-emerald-400";
  let strokeColor = "stroke-emerald-400";
  let bgGradient = "from-emerald-950/40 via-slate-950 to-slate-900";
  let borderColor = "border-emerald-500/40";
  let badgeLabel = "REAL / GENUINE MEDIA";
  let badgeBg = "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";

  if (isFake) {
    themeColor = "text-rose-400";
    strokeColor = "stroke-rose-400";
    bgGradient = "from-rose-950/40 via-slate-950 to-slate-900";
    borderColor = "border-rose-500/40";
    badgeLabel = "FAKE / SYNTHETIC MEDIA";
    badgeBg = "bg-rose-500/10 border-rose-500/30 text-rose-400";
  } else if (isUncertain) {
    themeColor = "text-amber-400";
    strokeColor = "stroke-amber-400";
    bgGradient = "from-amber-950/40 via-slate-950 to-slate-900";
    borderColor = "border-amber-500/40";
    badgeLabel = "UNCERTAIN / INCONCLUSIVE";
    badgeBg = "bg-amber-500/10 border-amber-500/30 text-amber-400";
  }

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border-2 ${borderColor} bg-gradient-to-br ${bgGradient} p-6 sm:p-8 shadow-2xl transition-all`}
    >
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left Side: Circular Gauge */}
        <div className="relative flex flex-col items-center justify-center shrink-0">
          <svg className="h-40 w-40 -rotate-90 transform" viewBox="0 0 160 160">
            {/* Background Circle */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className="stroke-slate-800"
              strokeWidth="12"
              fill="transparent"
            />
            {/* Animated Gauge Circle */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className={`${strokeColor} transition-all duration-1000 ease-out`}
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Center Text inside circular gauge */}
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-black tracking-tight text-white font-mono">
              {isUncertain ? "~50%" : `${Math.round(confidence * 100)}%`}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              {isUncertain ? "Uncertain" : "Confidence"}
            </span>
          </div>
        </div>

        {/* Right Side: Verdict & Detailed Probabilities */}
        <div className="flex-1 space-y-4 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <span className={`inline-flex items-center space-x-1.5 rounded-full px-3 py-1 text-xs font-mono font-bold border ${badgeBg}`}>
                {isFake ? (
                  <AlertTriangle className="h-3.5 w-3.5" />
                ) : isUncertain ? (
                  <HelpCircle className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                <span>{badgeLabel}</span>
              </span>
              <h3 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-white">
                {isFake ? "Synthetic / Manipulated Media" : isUncertain ? "Ambiguous Visual Artifacts" : "Genuine Photographic Content"}
              </h3>
            </div>

            {/* Model & Latency Telemetry */}
            <div className="flex flex-col items-center md:items-end space-y-1 font-mono text-xs text-slate-400">
              <div className="flex items-center space-x-1.5">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                <span className="text-slate-300 font-semibold">{modelName}</span>
              </div>
              <div className="flex items-center space-x-1.5 text-[11px]">
                <Clock className="h-3.5 w-3.5 text-blue-400" />
                <span>Latency: {processingTimeMs} ms</span>
              </div>
            </div>
          </div>

          {/* Dual Real vs Fake Probability Bars */}
          <div className="space-y-2 pt-2 font-mono text-xs">
            {/* Fake / Synthetic Bar */}
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-slate-300">Fake / Synthetic Probability:</span>
                <span className="font-bold text-rose-400">{fakePct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-rose-400 rounded-full transition-all duration-700"
                  style={{ width: `${fakePct}%` }}
                />
              </div>
            </div>

            {/* Real / Genuine Bar */}
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-slate-300">Real / Genuine Probability:</span>
                <span className="font-bold text-emerald-400">{realPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
                  style={{ width: `${realPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Transparency Disclaimer if in demo mode */}
          {isDemoMode && (
            <p className="text-[11px] font-mono text-amber-400/90 pt-1">
              ⚠️ Development Model Notice: Inferred using prototype synthetic data. Replace with FaceForensics++ / Celeb-DF for publication benchmarking.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
