"use client";

import React, { useState } from "react";
import { VideoFrameDetection } from "@/lib/types";
import { Film, AlertCircle, CheckCircle2, HelpCircle, Clock, Hash } from "lucide-react";

interface FrameTimelineProps {
  frames: VideoFrameDetection[];
}

export default function FrameTimeline({ frames }: FrameTimelineProps) {
  const [selectedFrame, setSelectedFrame] = useState<VideoFrameDetection | null>(frames[0] || null);

  if (!frames || frames.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
            <Film className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">Minimum-Frame Sampling Timeline</h4>
            <p className="text-[10px] text-slate-400 font-mono">
              Temporal DNN analysis across {frames.length} normalized JPEG frames
            </p>
          </div>
        </div>

        <div className="text-xs font-mono text-slate-400">
          Fake / Manipulated:{" "}
          <span className="text-rose-400 font-bold">
            {frames.filter((f) => (f.prediction || "").toLowerCase() === "fake" || (f.prediction || "").toLowerCase() === "synthetic").length} / {frames.length}
          </span>
        </div>
      </div>

      {/* Frame Timeline Scroll Strip */}
      <div className="mt-4 flex items-center space-x-3 overflow-x-auto pb-4 pt-1 scrollbar-thin scrollbar-thumb-slate-700">
        {frames.map((frame) => {
          const normPred = (frame.prediction || "").toLowerCase();
          const isFake = normPred === "fake" || normPred === "synthetic";
          const isUncertain = normPred === "uncertain";
          const isSelected = selectedFrame?.frame_index === frame.frame_index;
          const fakeScore = Math.round((frame.fake_probability ?? frame.synthetic_probability ?? 0.5) * 100);

          return (
            <button
              key={frame.frame_index}
              onClick={() => setSelectedFrame(frame)}
              className={`flex-shrink-0 flex flex-col items-center rounded-xl p-2.5 border transition-all text-left group ${
                isSelected
                  ? "bg-slate-800/90 border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.3)] scale-105"
                  : "bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"
              }`}
            >
              <div className="flex items-center justify-between w-full space-x-2 text-[10px] font-mono text-slate-400 mb-1.5">
                <span>#{frame.frame_index}</span>
                <span>{frame.timestamp_sec.toFixed(1)}s</span>
              </div>

              {/* Progress bar representing fake confidence */}
              <div className="h-1.5 w-24 rounded-full bg-slate-800 overflow-hidden mb-2">
                <div
                  className={`h-full rounded-full ${
                    isFake ? "bg-rose-500" : isUncertain ? "bg-amber-400" : "bg-emerald-500"
                  }`}
                  style={{ width: `${fakeScore}%` }}
                />
              </div>

              <div className="flex items-center space-x-1">
                {isFake ? (
                  <span className="flex items-center space-x-1 rounded bg-rose-500/10 border border-rose-500/30 px-1.5 py-0.5 text-[9px] font-mono text-rose-400 font-bold">
                    <AlertCircle className="h-2.5 w-2.5" />
                    <span>FAKE {fakeScore}%</span>
                  </span>
                ) : isUncertain ? (
                  <span className="flex items-center space-x-1 rounded bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 text-[9px] font-mono text-amber-400 font-bold">
                    <HelpCircle className="h-2.5 w-2.5" />
                    <span>UNCERTAIN</span>
                  </span>
                ) : (
                  <span className="flex items-center space-x-1 rounded bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-mono text-emerald-400 font-bold">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    <span>REAL {Math.round((frame.real_probability ?? (1.0 - (frame.fake_probability ?? 0.5))) * 100)}%</span>
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Frame Detail Inspection */}
      {selectedFrame && (
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
            <div className="flex items-center space-x-2 font-mono">
              <span className="font-bold text-slate-200">Keyframe #{selectedFrame.frame_index}</span>
              <span className="text-slate-500">•</span>
              <span className="text-cyan-400">Timestamp: {selectedFrame.timestamp_sec.toFixed(3)}s</span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Verdict:</span>
              <span
                className={`font-mono font-bold uppercase ${
                  (selectedFrame.prediction || "").toLowerCase() === "fake" || (selectedFrame.prediction || "").toLowerCase() === "synthetic"
                    ? "text-rose-400"
                    : (selectedFrame.prediction || "").toLowerCase() === "uncertain"
                    ? "text-amber-400"
                    : "text-emerald-400"
                }`}
              >
                {selectedFrame.prediction} ({Math.round(selectedFrame.confidence * 100)}% confidence)
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-900/80 p-2 border border-slate-800/80">
              <span className="text-slate-400 block text-[10px]">Real Probability:</span>
              <span className="text-emerald-400 font-bold">
                {((selectedFrame.real_probability ?? (1.0 - (selectedFrame.fake_probability ?? 0.5))) * 100).toFixed(1)}%
              </span>
            </div>

            <div className="rounded-lg bg-slate-900/80 p-2 border border-slate-800/80">
              <span className="text-slate-400 block text-[10px]">Fake Probability:</span>
              <span className="text-rose-400 font-bold">
                {((selectedFrame.fake_probability ?? selectedFrame.synthetic_probability ?? 0.5) * 100).toFixed(1)}%
              </span>
            </div>

            <div className="rounded-lg bg-slate-900/80 p-2 border border-slate-800/80 overflow-hidden">
              <span className="text-slate-400 block text-[10px]">Frame SHA-256:</span>
              <span className="text-slate-300 truncate block select-all">{selectedFrame.sha256_hash}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
