import type { VideoJob, GenerationStage, StoryboardScene } from "@/types";
import { v4 as uuidv4 } from "uuid";

// In-memory store (replace with Redis in production)
const jobs = new Map<string, VideoJob>();

export function createJob(
  prompt: string,
  style: VideoJob["style"],
  length: VideoJob["length"],
  customLength?: number
): VideoJob {
  const job: VideoJob = {
    id: uuidv4(),
    prompt,
    style,
    length,
    customLength,
    stage: "storyboard",
    progress: 0,
    createdAt: new Date().toISOString(),
    shareToken: uuidv4().replace(/-/g, "").slice(0, 16),
  };
  jobs.set(job.id, job);
  simulateGeneration(job.id);
  return job;
}

export function getJob(id: string): VideoJob | undefined {
  return jobs.get(id);
}

export function getAllJobs(): VideoJob[] {
  return Array.from(jobs.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function generateStoryboard(prompt: string): StoryboardScene[] {
  const templates = [
    { description: `Opening shot: Establishing wide-angle visual for "${prompt.slice(0, 40)}..."`, duration: 5, voiceover: "Setting the scene…" },
    { description: "Mid shot: Close-up detail revealing the core subject with dramatic lighting", duration: 8, visualNotes: "Rack focus, shallow depth of field" },
    { description: "Action sequence: Dynamic movement with complementary background elements", duration: 10, voiceover: "Building tension and momentum" },
    { description: "Key message moment: Bold visual statement with minimal distractions", duration: 6 },
    { description: "Closing shot: Memorable outro that reinforces the brand or message", duration: 5, voiceover: "Call to action or brand sign-off" },
  ];
  return templates.map((t, i) => ({ ...t, id: uuidv4(), order: i + 1 }));
}

function simulateGeneration(jobId: string) {
  const STAGES: { stage: GenerationStage; duration: number; targetProgress: number }[] = [
    { stage: "storyboard", duration: 3000, targetProgress: 18 },
    { stage: "clips",      duration: 8000, targetProgress: 55 },
    { stage: "audio",      duration: 4000, targetProgress: 72 },
    { stage: "editing",    duration: 5000, targetProgress: 92 },
    { stage: "done",       duration: 1500, targetProgress: 100 },
  ];

  let elapsed = 0;
  for (const { stage, duration, targetProgress } of STAGES) {
    setTimeout(() => {
      const job = jobs.get(jobId);
      if (!job || job.stage === "error") return;
      job.stage = stage;
      job.progress = targetProgress;

      if (stage === "storyboard") {
        job.storyboard = generateStoryboard(job.prompt);
      }
      if (stage === "done") {
        job.completedAt = new Date().toISOString();
        job.title = job.prompt.slice(0, 60) + (job.prompt.length > 60 ? "…" : "");
        // In production this would be a real S3/Cloudinary URL
        job.videoUrl = undefined;
        job.thumbnailUrl = undefined;
      }
      jobs.set(jobId, job);
    }, elapsed);
    elapsed += duration;
  }
}
