import { NextResponse } from "next/server";
import { addDocument, listDocuments } from "@/lib/mock-store";
import type { DocumentTag } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: { projectId: string } },
) {
  return NextResponse.json({ documents: listDocuments(params.projectId) });
}

export async function POST(
  request: Request,
  { params }: { params: { projectId: string } },
) {
  const formData = await request.formData();
  const file = formData.get("file");
  const tags = formData.getAll("tags") as DocumentTag[];

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  if (file.type !== "application/pdf") {
    return NextResponse.json(
      { error: "Only PDF files are supported" },
      { status: 400 },
    );
  }

  const document = {
    id: `doc-${Date.now()}`,
    projectId: params.projectId,
    fileName: file.name,
    tags,
    sizeBytes: file.size,
    pageCount: 1,
    pdfUrl: "/sample-documents/sample.pdf",
    status: "uploaded" as const,
    uploadedAt: new Date().toISOString(),
  };
  addDocument(document);

  return NextResponse.json({ document }, { status: 201 });
}
