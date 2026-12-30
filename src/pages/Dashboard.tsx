import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStats, listDetections } from "../api";
import { computeStatsFromHistory, getScanHistory } from "../utils/scanHistory";
import StatCard from "../components/StatCard";
import VerdictBadge from "../components/VerdictBadge";
import { HistoryRowSkeleton } from "../components/Skeleton";
import EmptyState from "../components/EmptyState";
import { toast } from "../components/Toast";
import type { DetectionStats, DetectionSummary } from "../types";

function MiniDonut({ fake, real, uncertain }: { fake: number; real: number; uncertain: number }) {
  const total = fake + real + uncertain || 1;
  const fakeP = (fake / total) * 100;
  const realP = (real / total) * 100;
  const uncP = (uncertain / total) * 100;

  return (
    <div className="space-y-3">
      {[
        { label: "AI-generated", pct: fakeP, color: "bg-red-500", text: "text-red-400" },
        { label: "Real", pct: realP, color: "bg-emerald-500", text: "text-emerald-400" },
        { label: "Uncertain", pct: uncP, color: "bg-amber-500", text: "text-amber-400" },
      ].map((row) => (
        <div key={row.label}>
          <div className="flex justify-between text-xs mb-1">
            <span className={row.text}>{row.label}</span>
            <span className="text-gray-500 font-mono">{row.pct.toFixed(1)}%</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${row.color}`}
              style={{ width: `${row.pct}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function TrendBar({ items }: { items: DetectionSummary[] }) {
  const last20 = [...items].slice(0, 20).reverse();
  if (!last20.length) return null;
  return (
    <div>
      <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Recent scans (last 20)</p>
      <div className="flex items-end gap-1 h-12">
        {last20.map((item, i) => {
          const color =
            item.verdict === "fake"
              ? "bg-red-500"
              : item.verdict === "real"
                ? "bg-emerald-500"
                : "bg-amber-500";
          return (
            <Link
              key={i}
              to={`/result/${item.id}`}
              title={`${item.original_filename} — ${item.verdict}`}
              className={`flex-1 rounded-sm ${color} hover:opacity-70 transition-opacity`}
              style={{ height: `${Math.max(item.fake_probability * 100, 8)}%` }}
            />
          );
        })}
      </div>
      <div className="flex justify-between text-xs text-gray-700 mt-1">
        <span>oldest</span>
        <span>newest</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<DetectionStats | null>(null);
  const [recent, setRecent] = useState<DetectionSummary[]>([]);
  const [loading, setLoading] = useState(true);

 async function load() {
  setLoading(true);
  try {
    const [s, r] = await Promise.all([getStats(), listDetections({ limit: 20 })]);
    setStats(s);
    setRecent(r);
  } catch {
    const localHistory = getScanHistory();
    setRecent(localHistory.slice(0, 20));
    setStats(localHistory.length ? computeStatsFromHistory(localHistory) : null);
  } finally {
    setLoading(false);
  }
}

  useEffect(() => { load(); }, []);



const imageCount = recent.filter((r) => r.media_type !== "video").length;
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">TruthLens Image Analysis statistics and trends</p>
        </div>
        <button
          onClick={load}
          className="text-sm text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 transition-colors"
        >
          <span className={loading ? "animate-spin inline-block" : ""}>&#8635;</span>
          Refresh
        </button>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-900 border border-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Image analyzed" value={stats.total_analyzed} />
          <StatCard label="AI-generated" value={stats.fake_detected} accent="red" sub={`${Math.round(stats.fake_rate * 100)}% of total`} />
          <StatCard label="Confirmed real" value={stats.real_detected} accent="green" />
          <StatCard label="Avg AI score" value={`${Math.round(stats.avg_fake_probability * 100)}%`} accent="indigo" />
        </div>
      ) : null}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Verdict breakdown */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Verdict breakdown</h2>
          {stats ? (
            <MiniDonut
              fake={stats.fake_detected}
              real={stats.real_detected}
              uncertain={stats.uncertain}
            />
          ) : (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-6 bg-gray-800 rounded animate-pulse" />)}
            </div>
          )}
        <div className="pt-2 border-t border-gray-800 text-sm">
        <div className="bg-gray-800 rounded-lg p-2.5 text-center">
        <p className="text-xs text-gray-500 mb-0.5">Images scanned</p>
        <p className="font-semibold text-gray-200">{imageCount}</p>
        </div>
        </div>
        </div>
        {/* Recent trend + table */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <HistoryRowSkeleton key={i} />)}
            </div>
          ) : recent.length === 0 ? (
            <EmptyState
  icon={
    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 ring-4 ring-indigo-500/5 flex items-center justify-center text-indigo-400">
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 7V5a1 1 0 011-1h2M17 4h2a1 1 0 011 1v2M20 17v2a1 1 0 01-1 1h-2M7 20H5a1 1 0 01-1-1v-2" />
        <rect x="8" y="8" width="8" height="8" rx="1.5" />
      </svg>
    </div>
  }
     title="No detections yet"
     description="Upload an image to get started"
     action={
    <Link
      to="/AiVsReal"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
    >
      Analyze now
    </Link>
  }
/>
) : (
<>
              <TrendBar items={recent} />
              <div className="border-t border-gray-800 pt-4 space-y-2">
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Recent detections</p>
                {recent.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    to={`/result/${item.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-800 transition-colors group"
                  >
                    <div className={`w-2 h-2 rounded-full shrink-0 ${
                      item.verdict === "fake" ? "bg-red-500" :
                      item.verdict === "real" ? "bg-emerald-500" : "bg-amber-500"
                    }`} />
                    <span className="flex-1 text-sm text-gray-300 truncate group-hover:text-white transition-colors">
                      {item.original_filename}
                    </span>
                    <span className="text-xs text-gray-600 font-mono shrink-0">
                      {Math.round(item.fake_probability * 100)}%
                    </span>
                    <VerdictBadge verdict={item.verdict} />
                  </Link>
                ))}
                {recent.length > 6 && (
                  <Link to="/history" className="block text-center text-xs text-indigo-400 hover:text-indigo-300 pt-2 transition-colors">
                    View all {recent.length}+ detections
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
