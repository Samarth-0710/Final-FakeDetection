"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Image as ImageIcon,
  Cpu,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertCircle,
  FileText
} from "lucide-react";
import FileUpload from "@/components/file-upload";
import ConfidenceGauge from "@/components/confidence-gauge";
import NormalizationBadge from "@/components/normalization-badge";
import ForensicHeatmapModal from "@/components/forensic-heatmap-modal";
import { detectImage } from "@/lib/api";
import { ImageDetectionResponse } from "@/lib/types";

export default function ImageDetectionPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [modelChoice, setModelChoice] = useState<string>("auto");
  const [jpegQuality, setJpegQuality] = useState<number>(92);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<ImageDetectionResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleScan = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await detectImage(selectedFile, modelChoice, jpegQuality);
      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Detection failed. Please check backend connection.");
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
            OBJECTIVE 1 • DEEP NEURAL NETWORK
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-xs font-mono text-slate-400">Universal JPEG Normalization</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
          Image Synthetic Media Detection
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Determine whether an uploaded image is <strong>REAL / GENUINE</strong> or <strong>FAKE / SYNTHETIC / MANIPULATED</strong> using a Deep Neural Network with universal JPEG normalization.
        </p>
      </div>

      {/* Configuration & Controls */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4 text-xs">
            <span className="flex items-center space-x-1.5 font-mono text-slate-300">
              <Sliders className="h-4 w-4 text-cyan-400" />
              <span>Model Pipeline:</span>
            </span>
            <select
              value={modelChoice}
              onChange={(e) => setModelChoice(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none font-mono"
            >
              <option value="auto">Auto-Detect (MobileNetV3 Transfer Learning)</option>
              <option value="cnn">MobileNetV3 Deepfake CNN</option>
              <option value="demo">Prototype Forensic Heuristic (Demo)</option>
              <option value="ensemble">Multi-Model Ensemble</option>
            </select>
          </div>

          <div className="flex items-center space-x-3 text-xs font-mono">
            <span className="text-slate-400">Target JPEG Quality:</span>
            <input
              type="range"
              min="75"
              max="100"
              value={jpegQuality}
              onChange={(e) => setJpegQuality(Number(e.target.value))}
              className="accent-cyan-500 w-24"
            />
            <span className="rounded bg-slate-950 px-2 py-0.5 text-cyan-400 font-bold border border-slate-800">
              {jpegQuality}%
            </span>
          </div>
        </div>
      </div>

      {/* File Upload Zone */}
      <div className="space-y-4">
        <FileUpload
          acceptType="image"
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
              onClick={handleScan}
              disabled={isLoading}
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-950 hover:from-cyan-400 hover:to-blue-500 transition-all disabled:opacity-50 active:scale-95"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Normalizing to JPEG & Running DNN...</span>
                </>
              ) : (
                <>
                  <Cpu className="h-4 w-4" />
                  <span>Analyze Image Authenticity</span>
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

      {/* Result Presentation */}
      {result && (
        <div className="space-y-6 pt-4 border-t border-slate-800">
          {/* Top Result Actions */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-cyan-400" />
              <span>AI Detection Verdict</span>
            </h2>
            <Link
              href={`/results/${result.id}`}
              className="inline-flex items-center space-x-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Audit Report</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* JPEG Normalization Badge */}
          <NormalizationBadge metrics={result.normalization} />

          {/* Primary Confidence Gauge */}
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

          {/* Supporting Forensic Indicators Heatmap Modal */}
          {result.forensic_metrics && (
            <ForensicHeatmapModal metrics={result.forensic_metrics} />
          )}

          {/* Interpretability Explanation Box */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-xs text-slate-300 space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block font-bold">
              Neural Network Inference Reasoning
            </span>
            <p className="leading-relaxed font-mono text-slate-300">{result.explanation}</p>
          </div>

          {/* Action Reset Button */}
          <div className="flex justify-center pt-4">
            <button
              onClick={handleReset}
              className="rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-850 px-6 py-2.5 text-xs font-bold text-white transition-all shadow"
            >
              Analyze Another Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
