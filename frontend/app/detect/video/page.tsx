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
  Layers
} from "lucide-react";
import FileUpload from "@/components/file-upload";
import ConfidenceGauge from "@/components/confidence-gauge";
import FrameTimeline from "@/components/frame-timeline";
import { detectVideo } from "@/lib/api";
import { VideoDetectionResponse } from "@/lib/types";

export default function VideoDetectionPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sampleCount, setSampleCount] = useState<number>(10);
  const [jpegQuality, setJpegQuality] = useState<number>(92);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<VideoDetectionResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleScan = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await detectVideo(selectedFile, sampleCount, "mean", jpegQuality);
      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Video analysis failed. Please check backend connection.");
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
          <span className="rounded bg-blue-950 border border-blue-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-blue-400">
            MINIMUM-FRAME SAMPLER
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-xs font-mono text-slate-400">Temporal Deepfake Detection</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
          Minimum-Frame Video Forensics
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Extracts an optimal minimum set of video keyframes, standardizes each frame to normalized JPEG, and computes temporal consistency to detect synthetic face-swap manipulations.
        </p>
      </div>

      {/* Sampling Controls */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4 text-xs font-mono">
            <span className="flex items-center space-x-1.5 text-slate-300">
              <Sliders className="h-4 w-4 text-blue-400" />
              <span>Sample Frames Count:</span>
            </span>
            <input
              type="range"
              min="5"
              max="30"
              step="5"
              value={sampleCount}
              onChange={(e) => setSampleCount(Number(e.target.value))}
              className="accent-blue-500 w-28"
            />
            <span className="rounded bg-slate-950 px-2 py-1 text-blue-400 font-bold border border-slate-800">
              {sampleCount} Keyframes
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            Efficiency: <span className="text-emerald-400 font-semibold">95% Faster</span> than full-stream decoding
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
                  <span>Extracting Frames & Analyzing...</span>
                </>
              ) : (
                <>
                  <VideoIcon className="h-4 w-4" />
                  <span>Extract & Scan {sampleCount} Frames</span>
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
        <div className="space-y-6 pt-4 border-t border-slate-800">
          {/* Section Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-blue-400" />
              <span>Video Forensic Inspection Report</span>
            </h2>
            <Link
              href={`/results/${result.id}`}
              className="inline-flex items-center space-x-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Open Detailed Report</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Video Metadata & Cryptographic Digest Card */}
          <div className="rounded-2xl border border-blue-900/40 bg-slate-900/80 p-5 shadow-lg space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Film className="h-4 w-4 text-blue-400" />
                <span className="text-xs font-bold text-white">Stream & Container Metadata</span>
              </div>
              <span className="rounded bg-blue-950 border border-blue-800 px-2 py-0.5 text-[10px] font-mono text-blue-300">
                RAW BYTES PRESERVED
              </span>
            </div>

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
                <span className="text-[10px] uppercase text-slate-400 block">Temporal Variance</span>
                <span className="font-bold text-amber-400">{result.temporal_variance}</span>
              </div>
            </div>

            {/* SHA-256 and Merkle Root */}
            <div className="mt-2 space-y-1.5 font-mono text-[11px] text-slate-400 bg-slate-950/90 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-2 truncate">
                <Hash className="h-3 w-3 text-cyan-400 shrink-0" />
                <span className="text-slate-400 shrink-0">Original SHA-256:</span>
                <span className="truncate text-slate-300 select-all">{result.video_sha256}</span>
              </div>
              <div className="flex items-center space-x-2 truncate">
                <Layers className="h-3 w-3 text-blue-400 shrink-0" />
                <span className="text-slate-400 shrink-0">Keyframe Merkle Root:</span>
                <span className="truncate text-slate-300 select-all">{result.merkle_root}</span>
              </div>
            </div>
          </div>

          {/* Aggregated Confidence Gauge */}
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

          {/* Interactive Frame Timeline */}
          <FrameTimeline frames={result.frames} />

          {/* Explanation Text */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-xs text-slate-300 space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block font-bold">
              Temporal Aggregation Reasoning
            </span>
            <p className="leading-relaxed font-mono text-slate-300">{result.explanation}</p>
          </div>

          {/* Reset button */}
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
