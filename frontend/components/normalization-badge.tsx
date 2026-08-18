import React from "react";
import { CheckCircle2, ArrowRight, FileType, Sparkles, Hash, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { NormalizationMetrics } from "@/lib/types";

interface NormalizationBadgeProps {
  metrics: NormalizationMetrics;
}

export default function NormalizationBadge({ metrics }: NormalizationBadgeProps) {
  const formatBytes = (bytes: number) => {
    if (!bytes || bytes === 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const sizeDiff = (metrics.normalized_size_bytes || 0) - (metrics.original_size_bytes || 0);
  const isCompressed = sizeDiff < 0;
  const pctChange = metrics.original_size_bytes > 0
    ? Math.abs(((sizeDiff) / metrics.original_size_bytes) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="rounded-2xl border border-cyan-900/50 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-5 shadow-lg">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">JPEG Normalization Pipeline</h4>
            <p className="text-[10px] text-slate-400 font-mono">Standardized Universal Baseline Format (Q=92, sRGB Flattened)</p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-mono text-emerald-400">
          <CheckCircle2 className="h-3 w-3" />
          <span>STANDARDIZED</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        {/* Format Transformation */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
          <span className="text-[10px] uppercase font-mono text-slate-400">Container Format</span>
          <div className="mt-1.5 flex items-center space-x-1.5 font-mono text-xs">
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300 font-bold">
              {metrics.original_format}
            </span>
            <ArrowRight className="h-3 w-3 text-cyan-400" />
            <span className="rounded bg-cyan-950 border border-cyan-700/60 px-1.5 py-0.5 text-cyan-300 font-bold">
              JPEG
            </span>
          </div>
        </div>

        {/* Resolution */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
          <span className="text-[10px] uppercase font-mono text-slate-400">Resolution</span>
          <p className="mt-1.5 font-mono text-slate-200 font-bold">
            {metrics.width} × {metrics.height} px
          </p>
        </div>

        {/* Original vs Normalized Size */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
          <span className="text-[10px] uppercase font-mono text-slate-400">File Byte Size</span>
          <p className="mt-1.5 font-mono text-slate-200 text-[11px]">
            <span className="text-slate-400">{formatBytes(metrics.original_size_bytes)}</span> →{" "}
            <span className="text-cyan-400 font-bold">{formatBytes(metrics.normalized_size_bytes)}</span>
          </p>
        </div>

        {/* Accurate Size Change */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
          <span className="text-[10px] uppercase font-mono text-slate-400">Size Change</span>
          <div className="mt-1.5 flex items-center space-x-1 font-mono">
            {isCompressed ? (
              <span className="flex items-center text-emerald-400 font-bold text-xs">
                <ArrowDownRight className="h-3.5 w-3.5 mr-0.5" />
                -{pctChange}% (Compressed)
              </span>
            ) : sizeDiff === 0 ? (
              <span className="text-slate-300 font-bold text-xs">0.0% (Unchanged)</span>
            ) : (
              <span className="flex items-center text-amber-400 font-bold text-xs">
                <ArrowUpRight className="h-3.5 w-3.5 mr-0.5" />
                +{pctChange}% (Size Increase)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* SHA256 Normalized Digest */}
      <div className="mt-3 flex items-center space-x-2 rounded-lg bg-slate-950/80 border border-slate-800/80 px-3 py-1.5 text-[11px] font-mono text-slate-400 overflow-hidden">
        <Hash className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
        <span className="shrink-0 text-slate-400">Normalized JPEG SHA-256:</span>
        <span className="truncate text-slate-300 select-all">{metrics.sha256_hash}</span>
      </div>
    </div>
  );
}
