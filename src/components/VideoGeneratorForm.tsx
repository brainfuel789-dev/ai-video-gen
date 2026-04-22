"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Upload, X, Clock, Film, ChevronDown,
  Wand2, ImagePlus, Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { VideoStyle, VideoLength, VideoJob } from "@/types";

interface Props {
  onJobCreated: (job: VideoJob) => void;
}

const STYLES: { value: VideoStyle; label: string; desc: string; emoji: string }[] = [
  { value: "cinematic", label: "Cinematic", desc: "Film-grade quality", emoji: "🎬" },
  { value: "social_media", label: "Social Media", desc: "Viral-ready clips", emoji: "📱" },
  { value: "corporate", label: "Corporate", desc: "Professional tone", emoji: "💼" },
  { value: "vlog", label: "Vlog", desc: "Personal & candid", emoji: "🎥" },
  { value: "documentary", label: "Documentary", desc: "Narrative-driven", emoji: "📽️" },
  { value: "anime", label: "Anime", desc: "Stylized animation", emoji: "✨" },
];

const LENGTHS: { value: VideoLength; label: string; seconds: number }[] = [
  { value: "15s", label: "15s", seconds: 15 },
  { value: "30s", label: "30s", seconds: 30 },
  { value: "60s", label: "1 min", seconds: 60 },
  { value: "2min", label: "2 min", seconds: 120 },
];

const EXAMPLE_PROMPTS = [
  "A dramatic time-lapse of a city skyline transitioning from dawn to dusk with upbeat electronic music",
  "Promotional video for a luxury coffee brand with warm colors, slow pours, and jazz background",
  "High-energy sports highlight reel with fast cuts, slow-motion moments, and epic soundtrack",
  "Cinematic nature documentary about ocean life with peaceful narration and orchestral score",
];

export default function VideoGeneratorForm({ onJobCreated }: Props) {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<VideoStyle>("cinematic");
  const [length, setLength] = useState<VideoLength>("30s");
  const [customLength, setCustomLength] = useState(90);
  const [referenceFiles, setReferenceFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePromptChange = (value: string) => {
    setPrompt(value);
    setCharCount(value.length);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setReferenceFiles(prev => [...prev, ...files].slice(0, 5));
  };

  const removeFile = (index: number) => {
    setReferenceFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!prompt.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, length, customLength }),
      });
      const data = await res.json();
      if (data.job) {
        onJobCreated(data.job);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Prompt Input */}
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600/30 to-cyan-600/30 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
        <div className="relative bg-slate-900/80 border border-slate-700/60 group-focus-within:border-violet-500/50 rounded-2xl transition-all duration-300">
          <textarea
            value={prompt}
            onChange={e => handlePromptChange(e.target.value)}
            placeholder="Describe your video... (e.g. 'A 30-second cinematic trailer for a luxury watch brand with dramatic lighting, close-up shots, and orchestral music')"
            className="w-full bg-transparent resize-none p-5 pr-16 text-slate-200 placeholder-slate-500 text-sm leading-relaxed outline-none min-h-[140px] rounded-2xl"
            maxLength={2000}
          />
          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            <span className={cn(
              "text-xs font-mono",
              charCount > 1800 ? "text-red-400" : "text-slate-600"
            )}>
              {charCount}/2000
            </span>
          </div>

          {/* Example prompts */}
          {!prompt && (
            <div className="px-5 pb-4">
              <p className="text-xs text-slate-600 mb-2">Try an example:</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_PROMPTS.slice(0, 2).map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => handlePromptChange(ex)}
                    className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 hover:text-violet-300 hover:bg-slate-700 border border-slate-700/50 hover:border-violet-500/30 transition-all truncate max-w-xs"
                  >
                    {ex.slice(0, 50)}…
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Style Selector */}
      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Film size={12} />
          Video Style
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {STYLES.map(s => (
            <button
              key={s.value}
              onClick={() => setStyle(s.value)}
              className={cn(
                "relative flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-200",
                style === s.value
                  ? "bg-violet-600/20 border-violet-500/50 text-violet-200"
                  : "bg-slate-900/60 border-slate-700/50 text-slate-400 hover:border-slate-600 hover:text-slate-300"
              )}
            >
              <span className="text-xl leading-none">{s.emoji}</span>
              <div>
                <div className="text-sm font-medium">{s.label}</div>
                <div className="text-xs opacity-60">{s.desc}</div>
              </div>
              {style === s.value && (
                <motion.div
                  layoutId="style-indicator"
                  className="absolute inset-0 rounded-xl ring-1 ring-violet-500/50"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Length Selector */}
      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Clock size={12} />
          Duration
        </label>
        <div className="flex gap-2 flex-wrap">
          {LENGTHS.map(l => (
            <button
              key={l.value}
              onClick={() => setLength(l.value)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-200",
                length === l.value
                  ? "bg-cyan-600/20 border-cyan-500/50 text-cyan-300"
                  : "bg-slate-900/60 border-slate-700/50 text-slate-400 hover:border-slate-600 hover:text-slate-300"
              )}
            >
              {l.label}
            </button>
          ))}
          <button
            onClick={() => setLength("custom")}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-200",
              length === "custom"
                ? "bg-cyan-600/20 border-cyan-500/50 text-cyan-300"
                : "bg-slate-900/60 border-slate-700/50 text-slate-400 hover:border-slate-600 hover:text-slate-300"
            )}
          >
            Custom
          </button>
        </div>

        <AnimatePresence>
          {length === "custom" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 overflow-hidden"
            >
              <div className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-700/50">
                <span className="text-sm text-slate-400 w-16">Duration:</span>
                <input
                  type="range"
                  min={10}
                  max={600}
                  value={customLength}
                  onChange={e => setCustomLength(Number(e.target.value))}
                  className="flex-1 accent-cyan-500"
                />
                <span className="text-sm font-mono text-cyan-300 w-16 text-right">
                  {customLength >= 60 ? `${Math.floor(customLength / 60)}m ${customLength % 60}s` : `${customLength}s`}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Reference Images */}
      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <ImagePlus size={12} />
          Reference Images / Brand Assets
          <span className="text-slate-600 normal-case font-normal">(optional, max 5)</span>
        </label>

        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-3 p-4 rounded-xl border border-dashed border-slate-700/60 hover:border-violet-500/40 hover:bg-violet-600/5 cursor-pointer transition-all duration-200 group"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-violet-600/20 transition-colors">
            <Upload size={14} className="text-slate-500 group-hover:text-violet-400" />
          </div>
          <div>
            <p className="text-sm text-slate-400 group-hover:text-slate-300">Click to upload reference files</p>
            <p className="text-xs text-slate-600">PNG, JPG, MP4 up to 50MB</p>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={handleFileUpload}
        />

        {referenceFiles.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {referenceFiles.map((file, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-lg border border-slate-700/50 text-xs text-slate-400">
                <span className="max-w-[120px] truncate">{file.name}</span>
                <button onClick={() => removeFile(i)} className="hover:text-red-400 transition-colors">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate Button */}
      <button
        onClick={handleSubmit}
        disabled={!prompt.trim() || isSubmitting}
        className={cn(
          "w-full relative overflow-hidden py-4 rounded-2xl font-semibold text-base transition-all duration-300",
          prompt.trim() && !isSubmitting
            ? "bg-gradient-to-r from-violet-600 to-cyan-600 text-white hover:from-violet-500 hover:to-cyan-500 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.01] active:scale-[0.99]"
            : "bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700/50"
        )}
      >
        <span className="relative flex items-center justify-center gap-2.5">
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Starting generation…
            </>
          ) : (
            <>
              <Wand2 size={18} />
              Generate Video
              <Sparkles size={14} className="opacity-70" />
            </>
          )}
        </span>
        {prompt.trim() && !isSubmitting && (
          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-700" />
        )}
      </button>
    </div>
  );
}
