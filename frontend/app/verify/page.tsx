"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  Hash,
  Database,
  ArrowRight,
  RefreshCw,
  FileCheck2,
  Lock,
  Award
} from "lucide-react";
import FileUpload from "@/components/file-upload";
import { verifyVideo } from "@/lib/api";
import { VideoVerificationResponse } from "@/lib/types";
import confetti from "canvas-confetti";

export default function VerifyVideoPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<VideoVerificationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleVerify = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await verifyVideo(selectedFile);
      setResult(data);
      if (data.status === "AUTHENTIC") {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Verification failed.");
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-cyan-950 border border-cyan-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-cyan-400">
              LEDGER AUDIT
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs font-mono text-slate-400">Tamper Detection Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            Verify Video Authenticity
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Upload candidate media to test cryptographic integrity against on-chain block registrations.
          </p>
        </div>

        <Link
          href="/register"
          className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-indigo-300 hover:bg-slate-800 transition-all self-start sm:self-auto"
        >
          <span>Register Master Copy</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Upload Zone */}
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
              onClick={handleVerify}
              disabled={isLoading}
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-950 hover:from-cyan-500 hover:to-blue-500 transition-all disabled:opacity-50 active:scale-95"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Computing Hash & Checking Ledger...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Verify On-Chain Integrity</span>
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

      {/* Verification Outcome */}
      {result && (
        <div className="space-y-6 pt-4 border-t border-slate-800">
          {/* OUTCOME 1: AUTHENTIC */}
          {result.status === "AUTHENTIC" && (
            <div className="rounded-3xl border-2 border-emerald-500/40 bg-gradient-to-br from-emerald-950/40 via-slate-950 to-slate-900 p-6 sm:p-8 shadow-[0_0_30px_rgba(16,185,129,0.2)] space-y-6">
              <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div>
                  <span className="font-mono text-xs font-bold text-emerald-400 uppercase">
                    BIT-PERFECT CRYPTOGRAPHIC MATCH
                  </span>
                  <h2 className="text-2xl font-black text-white">AUTHENTIC ORIGINAL MASTER</h2>
                </div>
              </div>

              <p className="text-xs font-mono text-slate-300 leading-relaxed">
                {result.message}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
                  <span className="text-[10px] text-slate-400 uppercase block">Confirmed Block</span>
                  <span className="font-bold text-white">
                    Block #{result.registered_record?.block_number}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
                  <span className="text-[10px] text-slate-400 uppercase block">Registered Title</span>
                  <span className="font-bold text-cyan-300 truncate block">
                    {result.registered_record?.title}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
                  <span className="text-[10px] text-slate-400 uppercase block">Signing Authority</span>
                  <span className="font-bold text-slate-300 truncate block">
                    {result.registered_record?.owner}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 font-mono text-[11px]">
                <span className="text-slate-400 block mb-1">Computed SHA-256 Digest:</span>
                <span className="text-emerald-400 break-all select-all font-bold">
                  {result.computed_sha256}
                </span>
              </div>
            </div>
          )}

          {/* OUTCOME 2: TAMPERED */}
          {result.status === "TAMPERED" && (
            <div className="rounded-3xl border-2 border-rose-500/40 bg-gradient-to-br from-rose-950/40 via-slate-950 to-slate-900 p-6 sm:p-8 shadow-[0_0_30px_rgba(244,63,94,0.2)] space-y-6">
              <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400">
                  <AlertTriangle className="h-7 w-7" />
                </div>
                <div>
                  <span className="font-mono text-xs font-bold text-rose-400 uppercase">
                    INTEGRITY VIOLATION DETECTED
                  </span>
                  <h2 className="text-2xl font-black text-white">TAMPERED MEDIA FILE</h2>
                </div>
              </div>

              <p className="text-xs font-mono text-rose-300 leading-relaxed">
                {result.message}
              </p>

              {result.tamper_diff && (
                <div className="rounded-2xl bg-slate-950/90 border border-rose-900/50 p-4 space-y-3 font-mono text-xs">
                  <span className="text-rose-400 font-bold block text-[11px] uppercase">
                    Cryptographic Diff Analysis
                  </span>
                  <div className="space-y-1.5 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Registered Master Hash:</span>
                      <span className="text-slate-300 break-all select-all">
                        {result.tamper_diff.original_hash}
                      </span>
                    </div>
                    <div>
                      <span className="text-rose-400 block">Uploaded Candidate Hash:</span>
                      <span className="text-rose-400 break-all select-all font-bold">
                        {result.tamper_diff.candidate_hash}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-rose-950/20 border border-rose-800/40 p-4 text-xs text-rose-300">
                <strong className="block font-semibold mb-1">Forensic Finding:</strong>
                <span>
                  The candidate byte stream diverges from the authentic master copy. The file may have been re-encoded, trimmed, spliced, or had metadata stripped.
                </span>
              </div>
            </div>
          )}

          {/* OUTCOME 3: UNKNOWN */}
          {result.status === "UNKNOWN" && (
            <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 border border-slate-700 text-slate-400">
                  <HelpCircle className="h-7 w-7" />
                </div>
                <div>
                  <span className="font-mono text-xs font-bold text-slate-400 uppercase">
                    NO ON-CHAIN RECORD FOUND
                  </span>
                  <h2 className="text-2xl font-black text-white">UNKNOWN / UNREGISTERED MEDIA</h2>
                </div>
              </div>

              <p className="text-xs font-mono text-slate-300 leading-relaxed">
                {result.message}
              </p>

              <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 font-mono text-[11px]">
                <span className="text-slate-400 block mb-1">Candidate File SHA-256:</span>
                <span className="text-slate-300 break-all select-all font-bold">
                  {result.computed_sha256}
                </span>
              </div>

              <div className="flex items-center space-x-3 pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center space-x-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-bold text-white transition-all shadow"
                >
                  <Award className="h-4 w-4" />
                  <span>Register This Video Now</span>
                </Link>
              </div>
            </div>
          )}

          {/* Reset Button */}
          <div className="flex justify-center pt-4">
            <button
              onClick={handleReset}
              className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-750 px-6 py-2.5 text-xs font-bold text-white transition-all shadow"
            >
              Verify Another File
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
