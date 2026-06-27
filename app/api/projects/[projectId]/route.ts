import { NextResponse } from "next/server";
import { getProject } from "@/lib/mock-store";

export async function GET(
  _request: Request,
  { params }: { params: { projectId: string } },
) {
  const project = getProject(params.projectId);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  return NextResponse.json({ project });
}
