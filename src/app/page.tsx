"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Zap, Globe, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import ParticleBackground from "@/components/ParticleBackground";
import VideoGeneratorForm from "@/components/VideoGeneratorForm";
import GenerationProgress from "@/components/GenerationProgress";
import VideoPlayer from "@/components/VideoPlayer";
import type { VideoJob } from "@/types";

type AppState = "idle" | "generating" | "done";

const STATS = [
  { label: "Videos Generated", value: "2.4M+", icon: Sparkles },
  { label: "Avg Generation Time", value: "~25s", icon: Zap },
  { label: "Countries", value: "180+", icon: Globe },
  { label: "Uptime", value: "99.9%", icon: ShieldCheck },
];

export default function HomePage() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [activeJob, setActiveJob] = useState<VideoJob | null>(null);

  const handleJobCreated = (job: VideoJob) => {
    setActiveJob(job);
    setAppState("generating");
  };

  const handleJobComplete = (job: VideoJob) => {
    setActiveJob(job);
    setAppState("done");
  };

  const handleRegenerate = () => {
    setAppState("idle");
    setActiveJob(null);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ParticleBackground />
      <div className="fixed inset-0 grid-bg pointer-events-none z-0" />
      <Navbar />

      <main className="relative z-10 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">

          <AnimatePresence mode="wait">
            {appState === "idle" && (
              <motion.div
                key="hero"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center mb-10"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-600/10 border border-violet-500/20 text-violet-300 text-xs font-medium mb-6">
                  <Sparkles size={11} />
                  Powered by Runway · Suno · GPT-4o
                </div>
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4 leading-tight">
                  Turn Words Into{" "}
                  <span className="gradient-text">Cinematic Videos</span>
                </h1>
                <p className="text-slate-400 text-lg leading-relaxed max-w-xl mx-auto">
                  Describe any video. Our AI writes the storyboard, generates clips,
                  composes music, and delivers a fully-edited 1080p masterpiece.
                </p>
                <div className="grid grid-cols-4 gap-3 mt-8">
                  {STATS.map(({ label, value, icon: Icon }) => (
                    <div key={label} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/60 text-center">
                      <Icon size={14} className="text-violet-400 mx-auto mb-1.5" />
                      <div className="text-base font-bold text-slate-200">{value}</div>
                      <div className="text-xs text-slate-600 leading-tight">{label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            layout
            className="bg-slate-900/70 backdrop-blur-xl border border-slate-700/50 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden"
          >
            <div className="flex items-center gap-3 p-5 border-b border-slate-800/60">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
              <span className="ml-3 text-xs text-slate-500 font-mono">
                {appState === "idle" && "frameforge.ai — new generation"}
                {appState === "generating" && `frameforge.ai — generating · job:${activeJob?.id?.slice(0, 8)}…`}
                {appState === "done" && `frameforge.ai — complete · ${activeJob?.id?.slice(0, 8)}`}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <AnimatePresence mode="wait">
                {appState === "idle" && (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <VideoGeneratorForm onJobCreated={handleJobCreated} />
                  </motion.div>
                )}
                {appState === "generating" && activeJob && (
                  <motion.div key="progress" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <GenerationProgress job={activeJob} onComplete={handleJobComplete} />
                  </motion.div>
                )}
                {appState === "done" && activeJob && (
                  <motion.div key="player" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <VideoPlayer job={activeJob} onRegenerate={handleRegenerate} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {appState === "idle" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-12"
            >
              <h2 className="text-center text-sm font-medium text-slate-500 uppercase tracking-widest mb-6">How it works</h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[
                  { step: "01", title: "Describe", desc: "Type your video idea in plain English" },
                  { step: "02", title: "Storyboard", desc: "AI breaks your idea into scenes" },
                  { step: "03", title: "Generate", desc: "Clips, music, and captions are created" },
                  { step: "04", title: "Download", desc: "Get your 1080p MP4 in seconds" },
                ].map(({ step, title, desc }) => (
                  <div key={step} className="relative p-4 rounded-xl bg-slate-900/40 border border-slate-800/40">
                    <div className="text-xs font-mono text-violet-600 mb-2">{step}</div>
                    <div className="text-sm font-semibold text-slate-300 mb-1">{title}</div>
                    <div className="text-xs text-slate-600 leading-relaxed">{desc}</div>
                    {step !== "04" && (
                      <div className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 text-slate-700 text-lg z-10">›</div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
