export type VideoStyle = "cinematic" | "social_media" | "corporate" | "vlog" | "documentary" | "anime";
export type VideoLength = "15s" | "30s" | "60s" | "2min" | "custom";

export type GenerationStage =
  | "idle"
  | "storyboard"
  | "clips"
  | "audio"
  | "editing"
  | "done"
  | "error";

export interface StoryboardScene {
  id: string;
  order: number;
  description: string;
  duration: number;
  voiceover?: string;
  visualNotes?: string;
}

export interface VideoJob {
  id: string;
  prompt: string;
  style: VideoStyle;
  length: VideoLength;
  customLength?: number;
  stage: GenerationStage;
  progress: number;
  storyboard?: StoryboardScene[];
  videoUrl?: string;
  thumbnailUrl?: string;
  shareToken?: string;
  error?: string;
  createdAt: string;
  completedAt?: string;
  title?: string;
}
