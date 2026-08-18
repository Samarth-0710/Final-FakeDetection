"use client";

import React, { useState } from "react";
import { ShieldCheck, Award, Copy, Check, Download, ExternalLink, Hash, Database } from "lucide-react";
import { DigitalCertificate } from "@/lib/types";

interface CertificateModalProps {
  certificate: DigitalCertificate;
  onClose?: () => void;
}

export default function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const downloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(certificate, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${certificate.certificate_id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-cyan-500/40 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-8 shadow-[0_0_40px_rgba(6,182,212,0.2)]">
      {/* Decorative seal watermark */}
      <div className="pointer-events-none absolute -right-8 -bottom-8 opacity-5 text-cyan-400">
        <Award className="h-64 w-64" />
      </div>

      {/* Certificate Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
            <Award className="h-7 w-7" />
          </div>
          <div>
            <span className="font-mono text-xs font-semibold text-cyan-400 tracking-wider uppercase">
              Verifiable Provenance Credential
            </span>
            <h3 className="text-xl font-extrabold tracking-tight text-white">{certificate.title}</h3>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-mono font-bold text-emerald-400">
            ON-CHAIN CONFIRMED
          </span>
        </div>
      </div>

      {/* Certificate Details Grid */}
      <div className="mt-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Certificate ID</span>
            <span className="font-mono font-bold text-sm text-cyan-300 select-all">
              {certificate.certificate_id}
            </span>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Timestamp</span>
            <span className="font-mono text-xs text-slate-200">{certificate.timestamp}</span>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Block Height</span>
            <span className="font-mono font-bold text-sm text-slate-200">
              Block #{certificate.block_number}
            </span>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Signing Authority</span>
            <span className="font-mono text-xs text-slate-300">{certificate.creator}</span>
          </div>
        </div>

        {/* Cryptographic Hashes */}
        <div className="space-y-2.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 p-4">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
              <span className="flex items-center space-x-1">
                <Hash className="h-3 w-3 text-cyan-400" />
                <span>Original Video SHA-256:</span>
              </span>
              <button
                onClick={() => copyToClipboard(certificate.cryptographic_proof.video_sha256, "sha")}
                className="hover:text-cyan-400 transition-colors flex items-center space-x-1"
              >
                {copiedField === "sha" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copiedField === "sha" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="font-mono text-[11px] text-slate-300 break-all select-all bg-slate-900/80 p-2 rounded-lg border border-slate-800/60">
              {certificate.cryptographic_proof.video_sha256}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
              <span className="flex items-center space-x-1">
                <Database className="h-3 w-3 text-blue-400" />
                <span>Keyframe Merkle Root:</span>
              </span>
              <button
                onClick={() => copyToClipboard(certificate.cryptographic_proof.merkle_root, "merkle")}
                className="hover:text-cyan-400 transition-colors flex items-center space-x-1"
              >
                {copiedField === "merkle" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copiedField === "merkle" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="font-mono text-[11px] text-slate-300 break-all select-all bg-slate-900/80 p-2 rounded-lg border border-slate-800/60">
              {certificate.cryptographic_proof.merkle_root}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
              <span>Transaction Hash:</span>
              <button
                onClick={() => copyToClipboard(certificate.transaction_hash, "tx")}
                className="hover:text-cyan-400 transition-colors flex items-center space-x-1"
              >
                {copiedField === "tx" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copiedField === "tx" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="font-mono text-[11px] text-cyan-400 break-all select-all bg-slate-900/80 p-2 rounded-lg border border-cyan-900/40">
              {certificate.transaction_hash}
            </p>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] font-mono text-slate-500">
          Issuer: {certificate.issuer}
        </span>

        <div className="flex items-center space-x-3">
          <button
            onClick={downloadJson}
            className="flex items-center space-x-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white transition-all shadow"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download JSON-LD Certificate</span>
          </button>
        </div>
      </div>
    </div>
  );
}
