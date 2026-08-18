"use client";

import React, { useState, useRef, ChangeEvent, DragEvent } from "react";
import { UploadCloud, FileType, X, Film, Image as ImageIcon, AlertCircle } from "lucide-react";

interface FileUploadProps {
  acceptType: "image" | "video" | "both";
  onFileSelected: (file: File) => void;
  onClear?: () => void;
  isLoading?: boolean;
  selectedFile?: File | null;
}

export default function FileUpload({
  acceptType,
  onFileSelected,
  onClear,
  isLoading = false,
  selectedFile = null,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptedFormats =
    acceptType === "image"
      ? ".png,.jpg,.jpeg,.webp,.bmp,.tiff"
      : acceptType === "video"
      ? ".mp4,.mov,.avi,.webm,.mkv"
      : ".png,.jpg,.jpeg,.webp,.bmp,.mp4,.mov,.webm";

  const handleFile = (file: File) => {
    setErrorMsg(null);

    // Format validation
    const isImage = file.type.startsWith("image/") || /\.(png|jpe?g|webp|bmp|tiff)$/i.test(file.name);
    const isVideo = file.type.startsWith("video/") || /\.(mp4|mov|avi|webm|mkv)$/i.test(file.name);

    if (acceptType === "image" && !isImage) {
      setErrorMsg("Please upload a valid image file (PNG, JPG, WEBP, BMP, TIFF).");
      return;
    }
    if (acceptType === "video" && !isVideo) {
      setErrorMsg("Please upload a valid video file (MP4, MOV, AVI, WEBM, MKV).");
      return;
    }

    // Generate local preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onFileSelected(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (onClear) onClear();
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedFormats}
        onChange={handleChange}
        className="hidden"
      />

      {errorMsg && (
        <div className="mb-3 flex items-center space-x-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? "border-cyan-400 bg-cyan-950/30 scale-[1.01]"
              : "border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900/80"
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mb-4 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <UploadCloud className="h-7 w-7" />
          </div>
          <h4 className="text-sm font-semibold text-slate-200">
            Click to browse or drag and drop
          </h4>
          <p className="mt-1 text-xs text-slate-400 font-mono">
            {acceptType === "image"
              ? "PNG, JPG, JPEG, WEBP, BMP (Normalized to JPEG)"
              : acceptType === "video"
              ? "MP4, MOV, AVI, WEBM, MKV (Minimum-Frame Analysis)"
              : "Supports all standard image & video formats"}
          </p>
          <span className="mt-3 rounded-full bg-slate-800 px-3 py-1 text-[10px] font-mono text-slate-300">
            Automatic SHA-256 Hashing & Format Normalization
          </span>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              {selectedFile.type.startsWith("video/") || selectedFile.name.endsWith(".mp4") ? (
                <Film className="h-5 w-5 text-blue-400" />
              ) : (
                <ImageIcon className="h-5 w-5 text-cyan-400" />
              )}
              <div className="max-w-[240px] sm:max-w-md truncate">
                <span className="font-mono text-xs text-slate-200 font-semibold block truncate">
                  {selectedFile.name}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {formatSize(selectedFile.size)} • {selectedFile.type || "binary"}
                </span>
              </div>
            </div>

            <button
              onClick={handleReset}
              disabled={isLoading}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 transition-colors disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Media Preview Thumbnail */}
          {previewUrl && (
            <div className="mt-3 flex items-center justify-center rounded-xl bg-slate-950 p-2 overflow-hidden max-h-60">
              {selectedFile.type.startsWith("video/") || selectedFile.name.endsWith(".mp4") ? (
                <video
                  src={previewUrl}
                  controls
                  className="max-h-52 w-full rounded-lg object-contain"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Upload Preview"
                  className="max-h-52 rounded-lg object-contain"
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
