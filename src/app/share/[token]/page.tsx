"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, Download, ExternalLink, Loader2 } from "lucide-react";
import Link from "next/link";
import ParticleBackground from "@/components/ParticleBackground";
import type { VideoJob } from "@/types";

export default function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const [job, setJob] = useState<VideoJob | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In production, look up by share token
    setLoading(false);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#080b14] flex flex-col items-center justify-center px-4">
      <ParticleBackground />
      <div className="relative z-10 w-full max-w-lg text-center">
        <Link href="/" className="inline-flex items-center gap-2 mb-8">
          <span className="text-xl font-bold gradient-text">FrameForge AI</span>
        </Link>

        {loading ? (
          <Loader2 size={32} className="text-violet-400 animate-spin mx-auto" />
        ) : (
          <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl">
            <div className="aspect-video bg-gradient-to-br from-slate-900 via-violet-950/30 to-slate-900 rounded-2xl flex items-center justify-center mb-4">
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center mx-auto mb-3">
                  <Play size={22} className="text-violet-300 ml-1" />
                </div>
                <p className="text-slate-500 text-sm">Shared video</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                href="/"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-sm font-medium"
              >
                <ExternalLink size={14} />
                Create your own
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
