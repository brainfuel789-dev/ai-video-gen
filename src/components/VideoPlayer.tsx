"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Download, Share2, RefreshCw, Play, Pause, Volume2, VolumeX,
  Maximize, Check, Copy, ExternalLink
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { VideoJob } from "@/types";

interface Props {
  job: VideoJob;
  onRegenerate: () => void;
}

export default function VideoPlayer({ job, onRegenerate }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showShareTooltip, setShowShareTooltip] = useState(false);
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const pct = (videoRef.current.currentTime / videoRef.current.duration) * 100;
    setProgress(pct || 0);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = pct * videoRef.current.duration;
  };

  const handleDownload = () => {
    if (!job.videoUrl) return;
    const a = document.createElement("a");
    a.href = job.videoUrl;
    a.download = `frameforge-${job.id}.mp4`;
    a.click();
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/share/${job.shareToken}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setShowShareTooltip(true);
      setTimeout(() => {
        setCopied(false);
        setShowShareTooltip(false);
      }, 2000);
    } catch {
      setShowShareTooltip(true);
      setTimeout(() => setShowShareTooltip(false), 2000);
    }
  };

  const fullscreen = () => {
    videoRef.current?.requestFullscreen?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-4"
    >
      {/* Success banner */}
      <div className="flex items-center gap-3 p-3 bg-emerald-900/20 border border-emerald-700/30 rounded-xl">
        <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
          <Check size={14} className="text-emerald-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-emerald-300">Your video is ready!</p>
          <p className="text-xs text-emerald-600 truncate">{job.title || job.prompt}</p>
        </div>
      </div>

      {/* Video container */}
      <div className="relative group rounded-2xl overflow-hidden bg-black border border-slate-700/50 shadow-2xl shadow-black/50">
        {job.videoUrl ? (
          <video
            ref={videoRef}
            src={job.videoUrl}
            poster={job.thumbnailUrl}
            className="w-full aspect-video object-cover"
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => setIsPlaying(false)}
            onClick={togglePlay}
          />
        ) : (
          /* Demo: placeholder for video */
          <div
            className="w-full aspect-video bg-gradient-to-br from-slate-900 via-violet-950/30 to-slate-900 flex items-center justify-center cursor-pointer"
            onClick={togglePlay}
          >
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-violet-600/30 border border-violet-500/40 flex items-center justify-center mx-auto mb-3">
                <Play size={24} className="text-violet-300 ml-1" />
              </div>
              <p className="text-slate-400 text-sm">Video preview</p>
              <p className="text-slate-600 text-xs mt-1">{job.prompt.slice(0, 60)}…</p>
            </div>
          </div>
        )}

        {/* Play/pause overlay */}
        <div
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          onClick={togglePlay}
        >
          <div className="w-14 h-14 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/20">
            {isPlaying ? (
              <Pause size={22} className="text-white" />
            ) : (
              <Play size={22} className="text-white ml-1" />
            )}
          </div>
        </div>

        {/* Controls overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
          {/* Progress bar */}
          <div
            className="h-1 bg-white/20 rounded-full mb-3 cursor-pointer overflow-hidden"
            onClick={handleSeek}
          >
            <div
              className="h-full bg-violet-500 rounded-full transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={togglePlay} className="text-white/80 hover:text-white transition-colors">
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button onClick={toggleMute} className="text-white/80 hover:text-white transition-colors">
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>
            <button onClick={fullscreen} className="text-white/80 hover:text-white transition-colors">
              <Maximize size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600 text-white text-sm font-medium transition-all hover:shadow-lg hover:shadow-violet-500/20 active:scale-[0.98]"
        >
          <Download size={15} />
          Download
        </button>

        <div className="relative">
          <button
            onClick={handleShare}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/60 hover:border-slate-600 text-slate-300 hover:text-white text-sm font-medium transition-all active:scale-[0.98]"
          >
            {copied ? <Check size={15} className="text-emerald-400" /> : <Share2 size={15} />}
            {copied ? "Copied!" : "Share"}
          </button>
          {showShareTooltip && !copied && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 border border-slate-700 rounded text-xs text-slate-300 whitespace-nowrap">
              Link copied to clipboard
            </div>
          )}
        </div>

        <button
          onClick={onRegenerate}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/60 hover:border-slate-600 text-slate-300 hover:text-white text-sm font-medium transition-all active:scale-[0.98]"
        >
          <RefreshCw size={15} />
          Retry
        </button>
      </div>

      {/* Scene tweaking */}
      {job.storyboard && job.storyboard.length > 0 && (
        <div className="bg-slate-900/60 rounded-xl border border-slate-700/50 p-4">
          <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">
            Scene Breakdown — click to regenerate a scene
          </h3>
          <div className="space-y-2">
            {job.storyboard.map((scene, i) => (
              <div
                key={scene.id}
                className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-800/60 cursor-pointer group/scene transition-colors"
              >
                <div className="flex-shrink-0 w-5 h-5 rounded bg-slate-700 flex items-center justify-center text-xs font-mono text-slate-400 group-hover/scene:bg-violet-600/30 group-hover/scene:text-violet-300 transition-colors">
                  {i + 1}
                </div>
                <p className="text-sm text-slate-400 group-hover/scene:text-slate-300 flex-1">{scene.description}</p>
                <RefreshCw size={12} className="text-slate-700 group-hover/scene:text-violet-400 flex-shrink-0 mt-0.5 transition-colors" />
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
