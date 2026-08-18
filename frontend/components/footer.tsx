import Link from "next/link";
import { ShieldCheck, GitBranch, Terminal, ExternalLink, Database, Cpu } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 text-xs">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1 */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center space-x-2 text-white">
              <ShieldCheck className="h-5 w-5 text-cyan-400" />
              <span className="font-bold tracking-tight text-sm">TAMPERPROOF FORENSICS</span>
              <span className="rounded bg-cyan-950 border border-cyan-800/60 px-1.5 py-0.5 text-[9px] font-mono text-cyan-400">
                PROD-READY
              </span>
            </div>
            <p className="text-slate-400 text-xs max-w-md leading-relaxed">
              Cryptographic video provenance verification coupled with deep learning synthetic media detection.
              Built on universal JPEG normalization, minimum-frame analysis, and immutable blockchain ledgers.
            </p>
            <div className="flex items-center space-x-4 pt-2 font-mono text-[11px] text-slate-500">
              <span className="flex items-center space-x-1">
                <Database className="h-3.5 w-3.5 text-cyan-400" />
                <span>EVM Ledger Simulation</span>
              </span>
              <span className="flex items-center space-x-1">
                <Cpu className="h-3.5 w-3.5 text-emerald-400" />
                <span>PyTorch / Torchvision</span>
              </span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px] mb-3">Forensic Modules</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/detect/image" className="hover:text-cyan-400 transition-colors">
                  Image Synthetic Detection
                </Link>
              </li>
              <li>
                <Link href="/detect/video" className="hover:text-cyan-400 transition-colors">
                  Minimum-Frame Video Scan
                </Link>
              </li>
              <li>
                <Link href="/auth/video" className="hover:text-cyan-400 transition-colors">
                  Blockchain Provenance Registry
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-cyan-400 transition-colors">
                  Evidence Audit Trail
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px] mb-3">Research & Spec</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="hover:text-cyan-400 transition-colors">
                  Forensic Methodology
                </Link>
              </li>
              <li>
                <a
                  href="http://localhost:8000/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1 hover:text-cyan-400 transition-colors"
                >
                  <span>FastAPI OpenAPI Spec</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <Link href="/about#faceforensics" className="hover:text-cyan-400 transition-colors">
                  FaceForensics++ Blueprint
                </Link>
              </li>
              <li>
                <Link href="/about#merkle" className="hover:text-cyan-400 transition-colors">
                  Merkle Tree Verification
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px] gap-4">
          <p>© 2026 Tamper-Proof Video Authentication & Synthetic Media Detection. College Research Project.</p>
          <div className="flex items-center space-x-4 font-mono">
            <span>SHA-256 + Merkle Audit</span>
            <span>•</span>
            <span>JPEG Normalization Pipeline</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
