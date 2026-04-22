"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VideoJob, GenerationStage } from "@/types";

interface Props {
  job: VideoJob;
  onComplete: (job: VideoJob) => void;
}

interface Stage {
  key: GenerationStage;
  label: string;
  detail: string;
  icon: string;
}

const STAGES: Stage[] = [
  { key: "storyboard", label: "Writing storyboard", detail: "Breaking prompt into scenes with GPT-4o…", icon: "📝" },
  { key: "clips", label: "Generating clips", detail: "Creating video clips with Runway Gen-3…", icon: "🎬" },
  { key: "audio", label: "Composing audio", detail: "Generating music & voiceover with Suno AI…", icon: "🎵" },
  { key: "editing", label: "Editing video", detail: "Adding transitions, captions & color grade…", icon: "✂️" },
  { key: "done", label: "Rendering final cut", detail: "Encoding to 1080p MP4…", icon: "🚀" },
];

const STAGE_ORDER: GenerationStage[] = ["storyboard", "clips", "audio", "editing", "done"];

export default function GenerationProgress({ job, onComplete }: Props) {
  const [currentJob, setCurrentJob] = useState<VideoJob>(job);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (currentJob.stage === "done" || currentJob.stage === "error") return;

    pollingRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/jobs/${currentJob.id}`);
        const data = await res.json();
        if (data.job) {
          setCurrentJob(data.job);
          if (data.job.stage === "done" || data.job.stage === "error") {
            clearInterval(pollingRef.current!);
            if (data.job.stage === "done") {
              onComplete(data.job);
            }
          }
        }
      } catch (err) {
        console.error(err);
      }
    }, 1500);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [currentJob.id]);

  const currentStageIndex = STAGE_ORDER.indexOf(currentJob.stage as GenerationStage);

  return (
    <div className="space-y-6">
      {/* Overall progress bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-300">
            {currentJob.stage === "error" ? "Generation failed" : "Generating your video…"}
          </span>
          <span className="text-sm font-mono text-violet-300">{Math.round(currentJob.progress)}%</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className={cn(
              "h-full rounded-full shimmer-bar",
              currentJob.stage === "error"
                ? "bg-red-500"
                : "bg-gradient-to-r from-violet-600 to-cyan-500"
            )}
            initial={{ width: "0%" }}
            animate={{ width: `${currentJob.progress}%` }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          />
        </div>
      </div>

      {/* Stages list */}
      <div className="space-y-2">
        {STAGES.map((stage, i) => {
          const stageIdx = STAGE_ORDER.indexOf(stage.key);
          const isDone = currentStageIndex > stageIdx || currentJob.stage === "done";
          const isActive = STAGE_ORDER[currentStageIndex] === stage.key && currentJob.stage !== "done";
          const isPending = !isDone && !isActive;

          return (
            <motion.div
              key={stage.key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all duration-500",
                isDone
                  ? "bg-emerald-900/10 border-emerald-800/30 text-emerald-300"
                  : isActive
                  ? "bg-violet-900/20 border-violet-700/40 text-violet-200"
                  : "bg-slate-900/30 border-slate-800/30 text-slate-600"
              )}
            >
              {/* Status icon */}
              <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                {isDone ? (
                  <CheckCircle2 size={18} className="text-emerald-400" />
                ) : isActive ? (
                  <Loader2 size={18} className="text-violet-400 animate-spin" />
                ) : (
                  <Circle size={18} className="text-slate-700" />
                )}
              </div>

              {/* Emoji */}
              <span className={cn("text-base leading-none", isPending && "opacity-30")}>
                {stage.icon}
              </span>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{stage.label}</p>
                {isActive && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs text-violet-400/70 mt-0.5"
                  >
                    {stage.detail}
                  </motion.p>
                )}
              </div>

              {isDone && (
                <span className="text-xs text-emerald-600 font-medium">Done</span>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Storyboard preview */}
      <AnimatePresence>
        {currentJob.storyboard && currentJob.storyboard.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/60 rounded-xl border border-slate-700/50 p-4"
          >
            <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              📋 Generated Storyboard
            </h3>
            <div className="space-y-2">
              {currentJob.storyboard.map((scene, i) => (
                <div key={scene.id} className="flex gap-3 text-sm">
                  <div className="flex-shrink-0 w-6 h-6 rounded-md bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-xs font-mono text-violet-300">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-300 leading-relaxed">{scene.description}</p>
                    <div className="flex gap-3 mt-1">
                      <span className="text-xs text-slate-600">{scene.duration}s</span>
                      {scene.voiceover && (
                        <span className="text-xs text-slate-600 truncate">🎤 {scene.voiceover}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error state */}
      {currentJob.stage === "error" && (
        <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-800/40 rounded-xl text-red-300">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Generation failed</p>
            <p className="text-xs text-red-400/70 mt-0.5">{currentJob.error || "An unexpected error occurred. Please try again."}</p>
          </div>
        </div>
      )}
    </div>
  );
}
