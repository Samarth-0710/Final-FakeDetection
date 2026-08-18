"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  History as HistoryIcon,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Image as ImageIcon,
  Video,
  RefreshCw,
  Layers,
  ArrowUpDown,
  Lock,
  FileText,
  HelpCircle,
  CheckCircle2
} from "lucide-react";
import { getHistory, deleteRecord } from "@/lib/api";
import { HistoryItem } from "@/lib/types";

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("date_desc");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      let mediaTypeParam: string | undefined = undefined;
      let predictionParam: string | undefined = undefined;

      if (activeFilter === "images") mediaTypeParam = "image";
      else if (activeFilter === "videos") mediaTypeParam = "video";
      else if (activeFilter === "fake") predictionParam = "fake";
      else if (activeFilter === "real") predictionParam = "real";

      const data = await getHistory(mediaTypeParam, predictionParam, 150, 0);
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error("Failed to load history", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [activeFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this scan record from the evidence locker?")) return;
    try {
      await deleteRecord(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setTotal((prev) => prev - 1);
    } catch (err) {
      alert("Failed to delete record.");
    }
  };

  // Search filter
  const filtered = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.file_name.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      (item.media_sha256 && item.media_sha256.toLowerCase().includes(q))
    );
  });

  // Sorting logic
  const sortedItems = [...filtered].sort((a, b) => {
    if (sortBy === "date_desc") {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    } else if (sortBy === "date_asc") {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    } else if (sortBy === "conf_desc") {
      return b.confidence - a.confidence;
    } else if (sortBy === "latency_asc") {
      return a.processing_time_ms - b.processing_time_ms;
    }
    return 0;
  });

  const filterTabs = [
    { id: "all", label: "All Media" },
    { id: "real", label: "Real / Genuine" },
    { id: "fake", label: "Fake / Synthetic" },
    { id: "images", label: "Images" },
    { id: "videos", label: "Videos" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-indigo-950 border border-indigo-800/60 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-indigo-400">
              AUDIT TRAIL
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs font-mono text-slate-400">Forensic Evidence Locker</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            Media Analysis Archive
          </h1>
        </div>

        <button
          onClick={fetchHistory}
          className="flex items-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Tabs & Search Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-mono font-semibold transition-all whitespace-nowrap ${
                activeFilter === tab.id
                  ? "bg-cyan-600 text-white shadow-lg shadow-cyan-950 border border-cyan-400"
                  : "bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center space-x-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search filename or SHA-256..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-56 sm:w-64 rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-mono"
            />
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-cyan-500 focus:outline-none font-mono"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="conf_desc">Highest Confidence</option>
            <option value="latency_asc">Lowest Latency</option>
          </select>
        </div>
      </div>

      {/* Evidence Table */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="p-12 text-center text-xs font-mono text-slate-400 flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="h-6 w-6 animate-spin text-cyan-400" />
            <span>Loading evidence locker records...</span>
          </div>
        ) : sortedItems.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-slate-400 space-y-2">
            <p>No media records matching the current filter criteria.</p>
            <p className="text-[11px] text-slate-500">Run an image or video detection to populate the evidence archive.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="border-b border-slate-800 bg-slate-950/70 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">File Name & Identifier</th>
                  <th className="px-5 py-3">Verdict</th>
                  <th className="px-5 py-3">Confidence</th>
                  <th className="px-5 py-3">Model</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedItems.map((item) => {
                  const normPred = (item.prediction || "").toLowerCase();
                  const isFake = normPred === "fake" || normPred === "synthetic";
                  const isUncertain = normPred === "uncertain";

                  return (
                    <tr key={item.id} className="hover:bg-slate-850/50 transition-all">
                      <td className="px-5 py-4">
                        {item.media_type === "video" ? (
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
                            <Video className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                            <ImageIcon className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 space-y-0.5">
                        <span className="font-bold text-white block truncate max-w-xs">{item.file_name}</span>
                        <span className="text-[10px] text-slate-500 block truncate max-w-xs">{item.media_sha256 || item.id}</span>
                      </td>

                      <td className="px-5 py-4">
                        {isFake ? (
                          <span className="inline-flex items-center space-x-1 rounded bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 text-[10px] text-rose-400 font-bold">
                            <AlertTriangle className="h-3 w-3" />
                            <span>FAKE</span>
                          </span>
                        ) : isUncertain ? (
                          <span className="inline-flex items-center space-x-1 rounded bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[10px] text-amber-400 font-bold">
                            <HelpCircle className="h-3 w-3" />
                            <span>UNCERTAIN</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 rounded bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] text-emerald-400 font-bold">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>REAL</span>
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-200">{Math.round(item.confidence * 100)}%</span>
                      </td>

                      <td className="px-5 py-4 text-slate-400 text-[11px] truncate max-w-xs">
                        {item.model_name}
                      </td>

                      <td className="px-5 py-4 text-slate-500 text-[10px]">
                        {new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>

                      <td className="px-5 py-4 text-right space-x-2">
                        <Link
                          href={`/results/${item.id}`}
                          className="inline-flex items-center space-x-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-slate-700 transition-all"
                        >
                          <FileText className="h-3 w-3" />
                          <span>Audit</span>
                        </Link>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                          title="Delete Record"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
