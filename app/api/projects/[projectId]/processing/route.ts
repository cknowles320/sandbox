import { NextResponse } from "next/server";
import {
  getJob,
  getJobProgress,
  getLatestJobForProject,
  listDocuments,
  startProcessingJob,
} from "@/lib/mock-store";

export async function POST(
  request: Request,
  { params }: { params: { projectId: string } },
) {
  const body = await request.json().catch(() => ({}));
  const documentIds: string[] =
    body.documentIds ?? listDocuments(params.projectId).map((d) => d.id);

  if (documentIds.length === 0) {
    return NextResponse.json(
      { error: "No documents to process" },
      { status: 400 },
    );
  }

  const job = startProcessingJob(params.projectId, documentIds);
  return NextResponse.json({ job }, { status: 201 });
}

export async function GET(
  request: Request,
  { params }: { params: { projectId: string } },
) {
  const url = new URL(request.url);
  const jobId = url.searchParams.get("jobId");
  const job = jobId ? getJob(jobId) : getLatestJobForProject(params.projectId);

  if (!job) {
    return NextResponse.json({ error: "No processing job found" }, { status: 404 });
  }

  return NextResponse.json(getJobProgress(job));
}
