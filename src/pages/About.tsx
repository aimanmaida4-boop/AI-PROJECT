import { useState } from "react";
import { Link } from "react-router-dom";
import PipelineStep from "../components/PipelineStep";

const PIPELINE = [
  {
    title: "Upload Image",
    description:
      "Upload or drag-and-drop an image in the React dashboard (including via AI Image Check). The frontend validates the file and sends it as multipart form data to the FastAPI POST /predict endpoint.",
  },
  {
    title: "Image Preprocessing",
    description:
      "The FastAPI backend reads image bytes in memory without saving raw uploads to disk, converts to RGB, resizes to 224 × 224 px, converts to a PyTorch tensor, and normalizes with CLIP mean values [0.48145466, 0.4578275, 0.40821073].",
  },
  {
    title: "OpenCLIP ViT-B-32 Feature Extraction",
    description:
      "A frozen pre-trained OpenCLIP ViT-B-32 vision transformer (32 × 32 patches) extracts a 512-dimensional feature embedding without retraining the backbone.",
  },
  {
    title: "PyTorch Linear Probe Classification",
    description:
      "A lightweight PyTorch linear probe classifier scores the 512-D embedding to distinguish Real photographs from AI-generated images (such as Midjourney, DALL-E, or Stable Diffusion) with a confidence score.",
  },
  {
    title: "Verdict & Confidence",
    description:
      "FastAPI returns JSON with the predicted label (Real or AI-Generated) and confidence percentage, which the React UI renders immediately.",
  },
  {
    title: "Local History Persistence",
    description:
      "Each completed scan (ID, filename, verdict, AI probability, confidence, media type, and timestamp) is saved locally in the browser via src/utils/scanHistory.ts under truthlens_scan_history_v1 (up to 20 scans) so History and Dashboard work without a server database.",
  },
];

const FAQ = [
  {
    q: "Where is my scan history stored?",
    a: "TruthLens stores your recent scan history locally in your browser using localStorage (key: truthlens_scan_history_v1). It keeps up to 20 latest scans, supports filtering and deletion, and avoids server database overhead.",
  },
  {
    q: "How are the History and Dashboard stats calculated?",
    a: "Summary counts and rates are computed client-side from your saved local scans using computeStatsFromHistory in src/utils/scanHistory.ts.",
  },
  {
    q: "Why use a frozen OpenCLIP ViT-B-32 backbone?",
    a: "Keeping OpenCLIP frozen reduces training cost and memory while preserving strong cross-generator generalization on unseen AI image tools compared to training a heavy detector from scratch.",
  },
  {
    q: "What happens if the backend API is offline?",
    a: "New predictions require the FastAPI POST /predict endpoint, while your previously saved scans remain available in History and Dashboard.",
  },
];

export default function About() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="max-w-3xl mx-auto space-y-12">
      {/* Hero */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-indigo-400 text-sm mb-2">
          TruthLens · Frozen OpenCLIP ViT-B-32
        </div>
        <h1 className="text-3xl font-bold text-white">About TruthLens</h1>
        <p className="text-gray-400 max-w-xl mx-auto">
          Detecting AI-generated images with a frozen OpenCLIP ViT-B-32 feature extractor, a
          lightweight PyTorch linear probe, a FastAPI backend, and browser localStorage history.
        </p>
      </div>

      {/* Pipeline */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-6">Detection pipeline</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          {PIPELINE.map((step, i) => (
            <PipelineStep
              key={i}
              step={i + 1}
              title={step.title}
              description={step.description}
              last={i === PIPELINE.length - 1}
            />
          ))}
        </div>
      </section>

      {/* Project & model specifications */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">Project &amp; model specifications</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { label: "Frontend", value: "React + TypeScript" },
            { label: "Backend API", value: "FastAPI (POST /predict)" },
            { label: "Feature Extractor", value: "OpenCLIP ViT-B-32 (frozen)" },
            { label: "Embedding Size", value: "512-D vector" },
            { label: "Classifier Head", value: "PyTorch Linear Probe" },
            { label: "Input Size", value: "224 × 224 px (32×32 patch)" },
            { label: "Benchmark", value: "GenImage" },
            { label: "Local Storage Key", value: "truthlens_scan_history_v1" },
            { label: "History Limit", value: "20 latest scans" },
            { label: "History Utility", value: "src/utils/scanHistory.ts" },
          ].map((s) => (
            <div
              key={s.label}
              className="flex justify-between items-center gap-3 bg-gray-900 border border-gray-800 rounded-xl px-4 py-3"
            >
              <span className="text-sm text-gray-500">{s.label}</span>
              <span className="text-sm font-medium text-gray-200 font-mono text-right">{s.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Classification output */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">Classification classes</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          {[
            { cls: "Class 0", label: "REAL PHOTOGRAPH", color: "text-emerald-400", bg: "bg-emerald-500/10" },
            { cls: "Class 1", label: "AI-GENERATED IMAGE", color: "text-red-400", bg: "bg-red-500/10" },
          ].map((row, i) => (
            <div
              key={row.cls}
              className={`flex items-center justify-between px-6 py-4 ${i > 0 ? "border-t border-gray-800" : ""} ${row.bg}`}
            >
              <span className="font-mono text-sm text-gray-300">{row.cls}</span>
              <span className={`text-sm font-bold tracking-widest ${row.color}`}>{row.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">FAQ</h2>
        <div className="space-y-2">
          {FAQ.map((item, i) => (
            <div
              key={i}
              className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-medium text-gray-200 hover:text-white transition-colors"
              >
                {item.q}
                <span className={`text-indigo-400 transition-transform ${openFaq === i ? "rotate-45" : ""}`}>+</span>
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4 text-sm text-gray-400 leading-relaxed border-t border-gray-800 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <Link
          to="/AiVsReal"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 transition-colors text-white font-medium px-6 py-3 rounded-xl"
        >
          AI Image Check
        </Link>
        <Link
          to="/history"
          className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 transition-colors text-gray-200 font-medium px-6 py-3 rounded-xl"
        >
          View History
        </Link>
      </div>
    </div>
  );
}