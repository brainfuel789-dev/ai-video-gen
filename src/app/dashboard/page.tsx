"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  LayoutDashboard, Video, Clock, CheckCircle2, AlertCircle,
  Loader2, Download, Share2, Trash2, Play, Sparkles, RefreshCw
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ParticleBackground from "@/components/ParticleBackground";
import { cn } from "@/lib/utils";
import type { VideoJob } from "@/types";

const STYLE_LABELS: Record<string, string> = {
  cinematic: "🎬 Cinematic",
  social_media: "📱 Social Media",
  corporate: "💼 Corporate",
  vlog: "🎥 Vlog",
  documentary: "📽️ Documentary",
  anime: "✨ Anime",
};

const LENGTH_LABELS: Record<string, string> = {
  "15s": "15 sec", "30s": "30 sec", "60s": "1 min", "2min": "2 min", custom: "Custom",
};

function StatusBadge({ stage }: { stage: VideoJob["stage"] }) {
  if (stage === "done") return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-900/30 border border-emerald-700/30 text-emerald-400 text-xs">
      <CheckCircle2 size={10} /> Done
    </span>
  );
  if (stage === "error") return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-900/30 border border-red-700/30 text-red-400 text-xs">
      <AlertCircle size={10} /> Failed
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-900/30 border border-violet-700/30 text-violet-400 text-xs">
      <Loader2 size={10} className="animate-spin" /> Generating
    </span>
  );
}

function VideoCard({ job, onDelete }: { job: VideoJob; onDelete: (id: string) => void }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const formattedDate = new Date(job.createdAt).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-slate-900/60 border border-slate-700/50 hover:border-slate-600/60 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/5"
    >
      {/* Thumbnail / Preview */}
      <div className="relative aspect-video bg-gradient-to-br from-slate-900 via-violet-950/20 to-slate-900 flex items-center justify-center overflow-hidden">
        {job.thumbnailUrl ? (
          <img src={job.thumbnailUrl} alt={job.title || job.prompt} className="w-full h-full object-cover" />
        ) : (
          <div className="text-center p-4">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2",
              job.stage === "done" ? "bg-emerald-600/20 border border-emerald-500/30" :
              job.stage === "error" ? "bg-red-600/20 border border-red-500/30" :
              "bg-violet-600/20 border border-violet-500/30"
            )}>
              {job.stage === "done" ? (
                <Play size={16} className="text-emerald-300 ml-0.5" />
              ) : job.stage === "error" ? (
                <AlertCircle size={16} className="text-red-300" />
              ) : (
                <Loader2 size={16} className="text-violet-300 animate-spin" />
              )}
            </div>
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{job.prompt.slice(0, 80)}</p>
          </div>
        )}

        {/* Progress overlay for generating */}
        {job.stage !== "done" && job.stage !== "error" && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all duration-500"
              style={{ width: `${job.progress}%` }}
            />
          </div>
        )}

        {/* Hover overlay */}
        {job.stage === "done" && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
              <Play size={20} className="text-white ml-1" />
            </div>
          </div>
        )}
      </div>

      {/* Card content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <StatusBadge stage={job.stage} />
          <span className="text-xs text-slate-600 font-mono">{job.progress}%</span>
        </div>

        <h3 className="text-sm font-medium text-slate-300 line-clamp-2 leading-relaxed mb-3">
          {job.title || job.prompt}
        </h3>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700/40">
            {STYLE_LABELS[job.style] || job.style}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700/40">
            <Clock size={10} className="inline mr-1 mb-0.5" />
            {LENGTH_LABELS[job.length] || job.length}
          </span>
        </div>

        <p className="text-xs text-slate-600 mb-3">{formattedDate}</p>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {job.stage === "done" && (
            <>
              <button
                onClick={() => job.videoUrl && window.open(job.videoUrl)}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 text-violet-300 text-xs font-medium transition-colors"
              >
                <Download size={12} /> Download
              </button>
              <button className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-slate-400 hover:text-slate-300 transition-colors">
                <Share2 size={12} />
              </button>
            </>
          )}
          {job.stage !== "done" && job.stage !== "error" && (
            <div className="flex-1 flex items-center gap-2 text-xs text-violet-400">
              <Loader2 size={12} className="animate-spin" />
              Processing…
            </div>
          )}
          {job.stage === "error" && (
            <Link
              href="/"
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-slate-400 hover:text-slate-300 text-xs transition-colors"
            >
              <RefreshCw size={12} /> Retry
            </Link>
          )}
          <button
            onClick={() => showDeleteConfirm ? onDelete(job.id) : setShowDeleteConfirm(true)}
            onBlur={() => setTimeout(() => setShowDeleteConfirm(false), 200)}
            className={cn(
              "p-1.5 rounded-lg border text-xs transition-colors",
              showDeleteConfirm
                ? "bg-red-900/30 border-red-700/40 text-red-400 hover:bg-red-900/50"
                : "bg-slate-800 border-slate-700/50 text-slate-600 hover:text-red-400 hover:border-red-800/40"
            )}
            title={showDeleteConfirm ? "Click to confirm delete" : "Delete"}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const [jobs, setJobs] = useState<VideoJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "done" | "generating" | "error">("all");

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = (id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id));
  };

  const filteredJobs = jobs.filter(j => {
    if (filter === "all") return true;
    if (filter === "generating") return j.stage !== "done" && j.stage !== "error";
    return j.stage === filter;
  });

  const stats = {
    total: jobs.length,
    done: jobs.filter(j => j.stage === "done").length,
    generating: jobs.filter(j => j.stage !== "done" && j.stage !== "error").length,
    failed: jobs.filter(j => j.stage === "error").length,
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ParticleBackground />
      <div className="fixed inset-0 grid-bg pointer-events-none z-0" />
      <Navbar />

      <main className="relative z-10 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2.5">
                <LayoutDashboard size={22} className="text-violet-400" />
                My Videos
              </h1>
              <p className="text-slate-500 text-sm mt-1">All your generated videos in one place</p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-sm font-medium hover:from-violet-500 hover:to-cyan-500 transition-all shadow-lg shadow-violet-500/20"
            >
              <Sparkles size={14} />
              New Video
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[
              { label: "Total Videos", value: stats.total, color: "text-slate-300" },
              { label: "Completed", value: stats.done, color: "text-emerald-400" },
              { label: "Processing", value: stats.generating, color: "text-violet-400" },
              { label: "Failed", value: stats.failed, color: "text-red-400" },
            ].map(({ label, value, color }) => (
              <div key={label} className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                <div className={cn("text-2xl font-bold", color)}>{value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {(["all", "done", "generating", "error"] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                  filter === f
                    ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
                    : "text-slate-500 hover:text-slate-300 border border-transparent hover:border-slate-700/40"
                )}
              >
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
                <span className="ml-1.5 text-xs opacity-60">
                  {f === "all" ? stats.total :
                   f === "done" ? stats.done :
                   f === "generating" ? stats.generating : stats.failed}
                </span>
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 size={24} className="text-violet-400 animate-spin" />
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-4">
                <Video size={24} className="text-slate-600" />
              </div>
              <p className="text-slate-500 font-medium mb-2">
                {filter === "all" ? "No videos yet" : `No ${filter} videos`}
              </p>
              <p className="text-slate-600 text-sm mb-6">Generate your first video to see it here</p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600/20 border border-violet-500/30 text-violet-300 text-sm hover:bg-violet-600/30 transition-colors"
              >
                <Sparkles size={14} />
                Create a video
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredJobs.map((job, i) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <VideoCard job={job} onDelete={handleDelete} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
