import { NextResponse } from "next/server";
import { getAllJobs } from "@/lib/jobStore";

export async function GET() {
  const jobs = getAllJobs();
  return NextResponse.json({ jobs });
}
