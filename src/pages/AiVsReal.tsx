
import { useState } from "react";
import { detectImage } from "../api";
import { saveScanToHistory } from "../utils/scanHistory";
import UploadZone from "../components/UploadZone";
import ConfidenceMeter from "../components/ConfidenceMeter";
import VerdictBadge from "../components/VerdictBadge";
import { ResultSkeleton } from "../components/Skeleton";
import { toast } from "../components/Toast";
import type { DetectionResult } from "../types";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface SlotProps {
  label: string;
  result: DetectionResult | null;
  loading: boolean;
  preview: string | null;
  onFile: (f: File) => void;
}

function Slot({ label, result, loading, preview, onFile }: SlotProps) {
  return (
    <div className="flex-1 space-y-4">
      <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
      <UploadZone onFile={onFile} loading={loading} label="Drop image" />

      {loading && <ResultSkeleton />}

      {!loading && result && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <VerdictBadge verdict={result.verdict} large />
            <span className="text-xs text-gray-500 font-mono">{result.processing_time_ms}ms</span>
          </div>
          <ConfidenceMeter fakeProb={result.fake_probability} confidence={result.confidence} />
           <p className="text-sm text-gray-300 font-mono">
           AI Score: {Math.round(result.fake_probability * 100)}%
           </p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-gray-800 rounded-lg p-2">
              <p className="text-xs text-gray-500 mb-0.5">Faces</p>
              <p className="font-semibold">{result.faces_count}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-2">
              <p className="text-xs text-gray-500 mb-0.5">Type</p>
              <p className="font-semibold">Image</p>
            </div>
          </div>
          {preview && (
            <img src={preview} alt="preview" className="w-full rounded-lg max-h-48 object-cover" />
          )}
          {result.gradcam_url && (
            <div>
              <p className="text-xs text-gray-500 mb-1">GradCAM</p>
              <img src={result.gradcam_url} alt="heatmap" className="w-full rounded-lg max-h-48 object-cover" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}



export default function AiVsReal() {
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  async function handleFile(file: File) {
    if (!IMAGE_TYPES.has(file.type)) {
      toast("Please upload a JPG, PNG, or WEBP image", "error");
      return;
    }
const nextPreview = URL.createObjectURL(file);
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextPreview;
    });

    setLoading(true);
    try {
      const data = await detectImage(file);
      const scanId = data.id ?? Date.now();
      const record: DetectionResult = {
        ...data,
        id: scanId,
        original_filename: data.original_filename ?? file.name,
        created_at: data.created_at ?? new Date().toISOString(),
      };

      setResult(record);
      saveScanToHistory({
        id: scanId,
        original_filename: record.original_filename,
        verdict: record.verdict,
        fake_probability: record.fake_probability,
        confidence: record.confidence ?? 0,
        media_type: "image",
        created_at: record.created_at,
      });
      toast(
        `${record.verdict.toUpperCase()} (${Math.round(record.fake_probability * 100)}%)`,
        record.verdict === "fake" ? "error" : "success"
      );
    } catch (err) {
      toast(`Analysis failed: ${err instanceof Error ? err.message : "error"}`, "error");
    } finally {
      setLoading(false);
    }

  }
    return (
      <div className="space-y-8">
      <div className="text-center">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Image Check</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Upload an image to check if it is AI or real
          </p>
        </div>
        </div>

      <div className="max-w-2xl mx-auto">
        <Slot
          label="Image"
          result={result}
          loading={loading}
          preview={preview}
          onFile={handleFile}
        />
      </div>
    </div>
  );
}
