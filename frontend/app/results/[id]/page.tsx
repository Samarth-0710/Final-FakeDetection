"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  Download,
  Printer,
  Hash,
  Layers,
  Clock,
  Cpu,
  Video,
  Image as ImageIcon,
  Sparkles
} from "lucide-react";
import { getRecordDetail } from "@/lib/api";
import { HistoryItem } from "@/lib/types";
import ConfidenceGauge from "@/components/confidence-gauge";
import NormalizationBadge from "@/components/normalization-badge";
import ForensicHeatmapModal from "@/components/forensic-heatmap-modal";
import FrameTimeline from "@/components/frame-timeline";

export default function ResultsPage() {
  const params = useParams();
  const id = params?.id as string;
  const [record, setRecord] = useState<HistoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getRecordDetail(id)
      .then((data) => setRecord(data))
      .catch((err) => setErrorMsg(err.message || "Failed to load report"))
      .finally(() => setIsLoading(false));
  }, [id]);

  const downloadJson = () => {
    if (!record) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(record, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `forensic_report_${record.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center font-mono text-xs text-slate-400">
        Loading cryptographic report #{id}...
      </div>
    );
  }

  if (errorMsg || !record) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center space-y-4">
        <AlertTriangle className="mx-auto h-8 w-8 text-rose-400" />
        <h2 className="text-lg font-bold text-white">Forensic Report Not Found</h2>
        <p className="text-xs text-slate-400 font-mono">{errorMsg || "Record does not exist."}</p>
        <Link
          href="/history"
          className="inline-flex items-center space-x-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Evidence Locker</span>
        </Link>
      </div>
    );
  }

  const isFake = record.prediction === "fake";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8 print:p-0 print:text-black">
      {/* Navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800 print:hidden">
        <Link
          href="/history"
          className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors font-mono"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Evidence Locker</span>
        </Link>

        <div className="flex items-center space-x-3">
          <button
            onClick={downloadJson}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-all"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-white shadow transition-all"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Header */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4 text-cyan-400" />
              <span className="font-mono text-xs text-cyan-400 font-bold uppercase">
                CERTIFIED FORENSIC AUDIT RECORD
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1">{record.file_name}</h1>
            <p className="text-xs font-mono text-slate-400 mt-1">Audit ID: {record.id}</p>
          </div>

          <div>
            {record.prediction === "fake" ? (
              <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-right">
                <span className="font-mono text-[10px] text-rose-400 uppercase font-bold block">
                  Classification
                </span>
                <span className="text-lg font-black text-rose-400">FAKE / SYNTHETIC</span>
              </div>
            ) : record.prediction === "uncertain" ? (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-right">
                <span className="font-mono text-[10px] text-amber-400 uppercase font-bold block">
                  Classification
                </span>
                <span className="text-lg font-black text-amber-400">UNCERTAIN</span>
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-right">
                <span className="font-mono text-[10px] text-emerald-400 uppercase font-bold block">
                  Classification
                </span>
                <span className="text-lg font-black text-emerald-400">REAL / GENUINE</span>
              </div>
            )}
          </div>
        </div>

        {/* Top Info Grid */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div className="rounded-xl bg-slate-950 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block">Media Type</span>
            <span className="font-bold text-white uppercase">{record.media_type}</span>
          </div>

          <div className="rounded-xl bg-slate-950 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block">Confidence</span>
            <span className="font-bold text-cyan-300">
              {Math.round(record.confidence * 100)}%
            </span>
          </div>

          <div className="rounded-xl bg-slate-950 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block">AI Model</span>
            <span className="font-bold text-slate-200 truncate block">{record.model_name}</span>
          </div>

          <div className="rounded-xl bg-slate-950 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block">Timestamp</span>
            <span className="font-bold text-slate-200">
              {record.created_at ? new Date(record.created_at).toLocaleDateString() : "-"}
            </span>
          </div>
        </div>
      </div>

      {/* Confidence Gauge */}
      <ConfidenceGauge
        prediction={record.prediction}
        confidence={record.confidence}
        syntheticProbability={record.synthetic_probability}
        realProbability={record.real_probability ?? (1.0 - (record.synthetic_probability ?? 0.5))}
        modelName={record.model_name}
        modelType={record.model_type}
        isDemoMode={record.is_demo_mode}
        processingTimeMs={record.processing_time_ms}
      />

      {/* Forensic Visuals (Image ELA/FFT) */}
      {record.forensic_metrics && (
        <ForensicHeatmapModal metrics={record.forensic_metrics} />
      )}

      {/* Video Frame Timeline */}
      {record.video_frames && record.video_frames.length > 0 && (
        <FrameTimeline frames={record.video_frames} />
      )}

      {/* Cryptographic Proof Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-3 font-mono text-xs">
        <h4 className="font-bold text-white flex items-center space-x-2">
          <Hash className="h-4 w-4 text-cyan-400" />
          <span>Cryptographic Signature Proofs</span>
        </h4>

        <div className="space-y-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400">
          <div className="flex items-center space-x-2 truncate">
            <span className="shrink-0 text-slate-400">SHA-256 Digest:</span>
            <span className="truncate text-slate-300 select-all">{record.media_sha256 || "N/A"}</span>
          </div>
          {record.merkle_root && (
            <div className="flex items-center space-x-2 truncate">
              <span className="shrink-0 text-slate-400">Keyframe Merkle Root:</span>
              <span className="truncate text-blue-300 select-all">{record.merkle_root}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
