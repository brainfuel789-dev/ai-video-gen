import { NextRequest, NextResponse } from "next/server";
import { createJob } from "@/lib/jobStore";
import type { VideoStyle, VideoLength } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, style, length, customLength } = body as {
      prompt: string;
      style: VideoStyle;
      length: VideoLength;
      customLength?: number;
    };

    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    if (prompt.length > 2000) {
      return NextResponse.json({ error: "Prompt too long (max 2000 chars)" }, { status: 400 });
    }

    const job = createJob(prompt.trim(), style, length, customLength);
    return NextResponse.json({ job }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
