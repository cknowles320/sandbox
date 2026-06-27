import { NextResponse } from "next/server";
import { listFindings } from "@/lib/mock-store";

export async function GET(
  _request: Request,
  { params }: { params: { projectId: string } },
) {
  return NextResponse.json({ findings: listFindings(params.projectId) });
}
