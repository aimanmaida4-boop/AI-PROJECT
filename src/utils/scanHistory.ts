import type { DetectionStats, DetectionSummary } from "../types";

const STORAGE_KEY = "truthlens_scan_history_v1";
const MAX_SCANS = 20;

export function getScanHistory(): DetectionSummary[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_SCANS);
  } catch {
    return [];
  }
}

export function saveScanToHistory(scan: DetectionSummary): DetectionSummary[] {
  const existing = getScanHistory().filter((item) => item.id !== scan.id);
  const updated = [scan, ...existing].slice(0, MAX_SCANS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function deleteScanFromHistory(id: string): DetectionSummary[] {
  const updated = getScanHistory().filter((item) => String(item.id) !== String(id));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function clearScanHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function computeStatsFromHistory(items: DetectionSummary[]): DetectionStats {
  const total_analyzed = items.length;
  const fake_detected = items.filter((i) => i.verdict === "fake").length;
  const real_detected = items.filter((i) => i.verdict === "real").length;
  const uncertain = items.filter((i) => i.verdict === "uncertain").length;

  const probSum = items.reduce((sum, i) => sum + (i.fake_probability ?? 0), 0);
  const avg_fake_probability = total_analyzed ? probSum / total_analyzed : 0;
  const fake_rate = total_analyzed ? fake_detected / total_analyzed : 0;

  return {
    total_analyzed,
    fake_detected,
    real_detected,
    uncertain,
    avg_fake_probability,
    fake_rate,
  };
}