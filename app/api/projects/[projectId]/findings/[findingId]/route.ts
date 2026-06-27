import { NextResponse } from "next/server";
import { getFinding, updateFindingStatus } from "@/lib/mock-store";
import type { FindingStatus } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: { findingId: string } },
) {
  const finding = getFinding(params.findingId);
  if (!finding) {
    return NextResponse.json({ error: "Finding not found" }, { status: 404 });
  }
  return NextResponse.json({ finding });
}

export async function PATCH(
  request: Request,
  { params }: { params: { findingId: string } },
) {
  const body = await request.json();
  const status = body.status as FindingStatus;
  const finding = updateFindingStatus(params.findingId, status);
  if (!finding) {
    return NextResponse.json({ error: "Finding not found" }, { status: 404 });
  }
  return NextResponse.json({ finding });
}
