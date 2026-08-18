"use client";

import React, { useState } from "react";
import { Eye, Layers, Sparkles, X, Info } from "lucide-react";
import { ForensicMetrics } from "@/lib/types";

interface ForensicHeatmapProps {
  metrics: ForensicMetrics;
  previewUrl?: string;
}

export default function ForensicHeatmapModal({ metrics, previewUrl }: ForensicHeatmapProps) {
  const [activeTab, setActiveTab] = useState<"ela" | "fft" | "original">("ela");

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Eye className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">Forensic Spectral & Residual Analysis</h4>
            <p className="text-[10px] text-slate-400 font-mono">Error Level Analysis & Fourier Spectrum</p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center space-x-1 rounded-lg bg-slate-950 p-1 border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab("ela")}
            className={`rounded-md px-2.5 py-1 font-medium transition-all ${
              activeTab === "ela"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            ELA Heatmap
          </button>
          <button
            onClick={() => setActiveTab("fft")}
            className={`rounded-md px-2.5 py-1 font-medium transition-all ${
              activeTab === "fft"
                ? "bg-cyan-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            2D FFT Power
          </button>
          {previewUrl && (
            <button
              onClick={() => setActiveTab("original")}
              className={`rounded-md px-2.5 py-1 font-medium transition-all ${
                activeTab === "original"
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Original Media
            </button>
          )}
        </div>
      </div>

      {/* Main Forensic Viewport */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Visual Heatmap Canvas */}
        <div className="md:col-span-7 flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950 p-3 min-h-[220px]">
          {activeTab === "ela" && metrics.ela_heatmap && (
            <div className="flex flex-col items-center">
              <img
                src={metrics.ela_heatmap}
                alt="Error Level Analysis Heatmap"
                className="max-h-[220px] rounded-lg object-contain border border-indigo-900/50 shadow-inner"
              />
              <span className="mt-2 text-[10px] font-mono text-indigo-300">
                Amplified JPEG Recompression Error Residue (ELA)
              </span>
            </div>
          )}

          {activeTab === "fft" && metrics.fft_spectrum && (
            <div className="flex flex-col items-center">
              <img
                src={metrics.fft_spectrum}
                alt="2D FFT Magnitude Spectrum"
                className="max-h-[220px] rounded-lg object-contain border border-cyan-900/50 shadow-inner"
              />
              <span className="mt-2 text-[10px] font-mono text-cyan-300">
                2D Fourier Magnitude Log Spectrum (Center = DC, Outer = High Frequency)
              </span>
            </div>
          )}

          {activeTab === "original" && previewUrl && (
            <div className="flex flex-col items-center">
              <img
                src={previewUrl}
                alt="Original Uploaded Preview"
                className="max-h-[220px] rounded-lg object-contain border border-slate-800 shadow-inner"
              />
              <span className="mt-2 text-[10px] font-mono text-slate-400">
                Original Input Frame
              </span>
            </div>
          )}

          {/* Fallback if no image */}
          {activeTab === "ela" && !metrics.ela_heatmap && (
            <p className="text-xs text-slate-500 font-mono">ELA Heatmap computation complete</p>
          )}
          {activeTab === "fft" && !metrics.fft_spectrum && (
            <p className="text-xs text-slate-500 font-mono">FFT Spectrum computation complete</p>
          )}
        </div>

        {/* Forensic Scores & Interpretation */}
        <div className="md:col-span-5 space-y-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">ELA Anomaly Score:</span>
              <span
                className={`font-mono font-bold ${
                  metrics.ela_anomaly_score > 0.5 ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {metrics.ela_anomaly_score}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400">High-Freq Energy Ratio:</span>
              <span className="font-mono text-cyan-400 font-bold">{metrics.fft_high_freq_ratio}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400">Spatial Edge Variance:</span>
              <span className="font-mono text-slate-300">{metrics.laplacian_variance}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3 text-[11px] text-slate-400 flex items-start space-x-2">
            <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {activeTab === "ela"
                ? "In authentic JPEGs, error levels remain uniformly dark across the image. Spliced or AI-generated regions exhibit prominent luminous high-error clusters."
                : "Generative AI networks (GANs, Diffusers) frequently exhibit distinct high-frequency checkerboard peaks in Fourier spectrum."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
