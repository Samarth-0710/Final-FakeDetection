"use client";

import React, { useState } from "react";
import {
  Lock,
  ShieldCheck,
  Award,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Hash,
  Database,
  Search,
  FileCheck2,
  Sparkles
} from "lucide-react";
import FileUpload from "@/components/file-upload";
import CertificateModal from "@/components/certificate-modal";
import { registerVideo, verifyVideo } from "@/lib/api";
import { VideoRegistrationResponse, VideoVerificationResponse } from "@/lib/types";
import confetti from "canvas-confetti";

export default function VideoAuthenticationPage() {
  const [activeTab, setActiveTab] = useState<"register" | "verify">("register");

  // Registration states
  const [regFile, setRegFile] = useState<File | null>(null);
  const [regTitle, setRegTitle] = useState<string>("Original Evidence Master Copy");
  const [regCreator, setRegCreator] = useState<string>("National Cyber Forensics Authority");
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [regResult, setRegResult] = useState<VideoRegistrationResponse | null>(null);
  const [regError, setRegError] = useState<string | null>(null);

  // Verification states
  const [verifyFile, setVerifyFile] = useState<File | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verifyResult, setVerifyResult] = useState<VideoVerificationResponse | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!regFile) return;
    setIsRegistering(true);
    setRegError(null);

    try {
      const data = await registerVideo(regFile, regTitle, regCreator);
      setRegResult(data);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      setRegError(err.message || "Registration failed. Please check backend connection.");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleVerify = async () => {
    if (!verifyFile) return;
    setIsVerifying(true);
    setVerifyError(null);

    try {
      const data = await verifyVideo(verifyFile);
      setVerifyResult(data);
      if (data.is_authentic) {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      }
    } catch (err: any) {
      setVerifyError(err.message || "Verification failed. Please check backend connection.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <span className="rounded bg-indigo-950 border border-indigo-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-indigo-400">
            CRYPTOGRAPHIC PROVENANCE
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-xs font-mono text-slate-400">EVM Ledger Verification</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
          Blockchain Video Authentication
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Protect master video assets against tampering. Register original byte streams into the immutable ledger and verify suspect candidate files in real-time.
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex rounded-2xl bg-slate-900/90 p-1.5 border border-slate-800 text-xs font-mono">
        <button
          onClick={() => setActiveTab("register")}
          className={`flex-1 flex items-center justify-center space-x-2 rounded-xl py-3 font-bold transition-all ${
            activeTab === "register"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Award className="h-4 w-4" />
          <span>1. Register Master Video on Ledger</span>
        </button>

        <button
          onClick={() => setActiveTab("verify")}
          className={`flex-1 flex items-center justify-center space-x-2 rounded-xl py-3 font-bold transition-all ${
            activeTab === "verify"
              ? "bg-cyan-600 text-white shadow-lg shadow-cyan-950"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Search className="h-4 w-4" />
          <span>2. Verify Video Authenticity & Tampering</span>
        </button>
      </div>

      {/* TAB 1: REGISTRATION */}
      {activeTab === "register" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Database className="h-4 w-4 text-indigo-400" />
              <span>Master Video Registration Parameters</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1.5">Asset Title / Identifier:</label>
                <input
                  type="text"
                  value={regTitle}
                  onChange={(e) => setRegTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-slate-200 focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g. CCTV Surveillance Camera 04"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1.5">Signing Authority / Creator:</label>
                <input
                  type="text"
                  value={regCreator}
                  onChange={(e) => setRegCreator(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-slate-200 focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g. Forensic Lab Authority"
                />
              </div>
            </div>
          </div>

          {/* Upload File */}
          <FileUpload
            acceptType="video"
            selectedFile={regFile}
            onFileSelected={(file) => {
              setRegFile(file);
              setRegResult(null);
            }}
            onClear={() => {
              setRegFile(null);
              setRegResult(null);
            }}
            isLoading={isRegistering}
          />

          {regFile && !regResult && (
            <div className="flex justify-end">
              <button
                onClick={handleRegister}
                disabled={isRegistering}
                className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-950 hover:from-indigo-500 hover:to-blue-500 transition-all disabled:opacity-50 active:scale-95"
              >
                {isRegistering ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Hashing & Minting Block...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>Seal & Mint On-Chain Provenance</span>
                  </>
                )}
              </button>
            </div>
          )}

          {regError && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300 flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{regError}</span>
            </div>
          )}

          {/* Registration Certificate */}
          {regResult && (
            <div className="space-y-6 pt-4 border-t border-slate-800">
              <div className="flex items-center space-x-2 text-emerald-400 font-mono text-xs font-bold">
                <CheckCircle2 className="h-4 w-4" />
                <span>{regResult.message}</span>
              </div>

              <CertificateModal certificate={regResult.certificate} />
            </div>
          )}
        </div>
      )}

      {/* TAB 2: VERIFICATION */}
      {activeTab === "verify" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-xs text-slate-300 leading-relaxed">
            <p>
              Upload any suspect video file. The system will compute a cryptographic SHA-256 hash in real time and query all confirmed blocks on the blockchain ledger.
            </p>
          </div>

          <FileUpload
            acceptType="video"
            selectedFile={verifyFile}
            onFileSelected={(file) => {
              setVerifyFile(file);
              setVerifyResult(null);
            }}
            onClear={() => {
              setVerifyFile(null);
              setVerifyResult(null);
            }}
            isLoading={isVerifying}
          />

          {verifyFile && !verifyResult && (
            <div className="flex justify-end">
              <button
                onClick={handleVerify}
                disabled={isVerifying}
                className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-950 hover:from-cyan-500 hover:to-blue-500 transition-all disabled:opacity-50 active:scale-95"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Computing Hash & Checking Ledger...</span>
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    <span>Verify Cryptographic Integrity</span>
                  </>
                )}
              </button>
            </div>
          )}

          {verifyError && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300 flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{verifyError}</span>
            </div>
          )}

          {/* Verification Result Banner */}
          {verifyResult && (
            <div className="space-y-6 pt-4 border-t border-slate-800">
              {verifyResult.is_authentic ? (
                /* AUTHENTIC MATCH */
                <div className="rounded-3xl border-2 border-emerald-500/40 bg-gradient-to-br from-emerald-950/40 via-slate-950 to-slate-900 p-6 sm:p-8 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                  <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                      <ShieldCheck className="h-7 w-7" />
                    </div>
                    <div>
                      <span className="font-mono text-xs font-bold text-emerald-400 uppercase">
                        100% BIT-PERFECT CRYPTOGRAPHIC MATCH
                      </span>
                      <h3 className="text-xl font-black text-white">AUTHENTIC ORIGINAL MASTER</h3>
                    </div>
                  </div>

                  <p className="mt-4 text-xs font-mono text-slate-300 leading-relaxed">
                    {verifyResult.message}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
                      <span className="text-[10px] text-slate-400 uppercase block">Registered Block</span>
                      <span className="font-bold text-white">
                        Block #{verifyResult.registered_record?.block_number}
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
                      <span className="text-[10px] text-slate-400 uppercase block">Asset Title</span>
                      <span className="font-bold text-cyan-300 truncate block">
                        {verifyResult.registered_record?.title}
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
                      <span className="text-[10px] text-slate-400 uppercase block">Signer</span>
                      <span className="font-bold text-slate-300 truncate block">
                        {verifyResult.registered_record?.owner}
                      </span>
                    </div>
                  </div>

                  {/* Computed Hash */}
                  <div className="mt-4 rounded-xl bg-slate-950 p-3 border border-slate-800 font-mono text-[11px]">
                    <span className="text-slate-400 block mb-1">Computed Video SHA-256:</span>
                    <span className="text-emerald-400 break-all select-all font-bold">
                      {verifyResult.computed_sha256}
                    </span>
                  </div>
                </div>
              ) : (
                /* TAMPERED / UNVERIFIED ALERT */
                <div className="rounded-3xl border-2 border-rose-500/40 bg-gradient-to-br from-rose-950/40 via-slate-950 to-slate-900 p-6 sm:p-8 shadow-[0_0_30px_rgba(244,63,94,0.2)]">
                  <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400">
                      <AlertTriangle className="h-7 w-7" />
                    </div>
                    <div>
                      <span className="font-mono text-xs font-bold text-rose-400 uppercase">
                        INTEGRITY VIOLATION DETECTED
                      </span>
                      <h3 className="text-xl font-black text-white">TAMPERED OR UNREGISTERED FILE</h3>
                    </div>
                  </div>

                  <p className="mt-4 text-xs font-mono text-rose-300 leading-relaxed">
                    {verifyResult.message}
                  </p>

                  <div className="mt-4 rounded-xl bg-slate-950 p-3 border border-slate-800 font-mono text-[11px]">
                    <span className="text-slate-400 block mb-1">Candidate File SHA-256 Digest:</span>
                    <span className="text-rose-400 break-all select-all font-bold">
                      {verifyResult.computed_sha256}
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl bg-rose-950/20 border border-rose-800/40 p-4 text-xs text-rose-300">
                    <strong className="block font-semibold mb-1">Forensic Advisory:</strong>
                    <span>
                      The byte stream differs from all authenticated master copies on the ledger. Do not rely on this media as genuine unmanipulated evidence.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
