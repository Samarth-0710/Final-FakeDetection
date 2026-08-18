import {
  ImageDetectionResponse,
  VideoDetectionResponse,
  MinimumFrameExperimentResponse,
  VideoRegistrationResponse,
  VideoVerificationResponse,
  ModelsListResponse,
  SystemHealth,
  HistoryItem,
  HistorySummary,
  NormalizationMetrics
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function getSystemHealth(): Promise<SystemHealth> {
  const res = await fetch(`${API_BASE}/health`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch system health");
  return res.json();
}

export async function getModels(): Promise<ModelsListResponse> {
  const res = await fetch(`${API_BASE}/models`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch models");
  return res.json();
}

export const getAvailableModels = getModels;

export async function normalizeImage(
  file: File,
  quality = 92
): Promise<{ success: boolean; normalization: NormalizationMetrics; message: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("quality", quality.toString());

  const res = await fetch(`${API_BASE}/media/normalize`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Normalization error" }));
    throw new Error(err.detail || "Normalization failed");
  }
  return res.json();
}

export async function detectImage(
  file: File,
  modelChoice = "auto",
  quality = 92
): Promise<ImageDetectionResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("model_choice", modelChoice);
  formData.append("jpeg_quality", quality.toString());

  const res = await fetch(`${API_BASE}/detect/image`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Image detection failed" }));
    throw new Error(err.detail || "Image detection failed");
  }
  return res.json();
}

export async function detectVideo(
  file: File,
  sampleCount = 10,
  aggregationMethod = "mean",
  quality = 92
): Promise<VideoDetectionResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("sample_count", sampleCount.toString());
  formData.append("aggregation_method", aggregationMethod);
  formData.append("jpeg_quality", quality.toString());

  const res = await fetch(`${API_BASE}/detect/video`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Video detection failed" }));
    throw new Error(err.detail || "Video detection failed");
  }
  return res.json();
}

export async function runMinimumFrameExperiment(
  file: File,
  frameCounts = "1,3,5,10",
  quality = 92
): Promise<MinimumFrameExperimentResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("frame_counts", frameCounts);
  formData.append("jpeg_quality", quality.toString());

  const res = await fetch(`${API_BASE}/detect/video/experiment`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Experiment benchmark failed" }));
    throw new Error(err.detail || "Experiment benchmark failed");
  }
  return res.json();
}

export async function registerVideo(
  file: File,
  title = "Original Video Proof",
  creator = "Forensic Authority Node"
): Promise<VideoRegistrationResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("title", title);
  formData.append("creator", creator);

  const res = await fetch(`${API_BASE}/auth/register-video`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Video registration failed" }));
    throw new Error(err.detail || "Video registration failed");
  }
  return res.json();
}

export async function verifyVideo(file: File): Promise<VideoVerificationResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/auth/verify-video`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Video verification failed" }));
    throw new Error(err.detail || "Video verification failed");
  }
  return res.json();
}

export async function getHistory(
  mediaType?: string,
  prediction?: string,
  limit = 50,
  offset = 0
): Promise<{ total: number; limit: number; offset: number; items: HistoryItem[] }> {
  const params = new URLSearchParams();
  if (mediaType) params.append("media_type", mediaType);
  if (prediction) params.append("prediction", prediction);
  params.append("limit", limit.toString());
  params.append("offset", offset.toString());

  const res = await fetch(`${API_BASE}/history?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch history");
  return res.json();
}

export async function getHistorySummary(): Promise<HistorySummary> {
  const res = await fetch(`${API_BASE}/history/stats/summary`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch history summary");
  return res.json();
}

export async function getRecordDetail(recordId: string): Promise<HistoryItem> {
  const res = await fetch(`${API_BASE}/history/${recordId}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch record detail");
  return res.json();
}

export async function deleteRecord(recordId: string): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/history/${recordId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete record");
  return res.json();
}
