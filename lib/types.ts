export type ProjectStatus = "not_started" | "in_progress" | "done";

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  documentCount: number;
  findingCount: number;
  updatedAt: string;
}

export type DocumentTag = "invoice" | "contract" | "report" | "compliance" | "other";

export type DocumentStatus = "uploaded" | "queued" | "processing" | "processed" | "error";

export interface ProjectDocument {
  id: string;
  projectId: string;
  fileName: string;
  tags: DocumentTag[];
  sizeBytes: number;
  pageCount: number;
  pdfUrl: string;
  status: DocumentStatus;
  uploadedAt: string;
}

export type ProcessingStatus = "queued" | "running" | "completed" | "error";

export interface ProcessingStep {
  label: string;
  thresholdPercent: number;
}

export interface ProcessingJob {
  id: string;
  projectId: string;
  documentIds: string[];
  status: ProcessingStatus;
  startedAt: string;
  durationMs: number;
  errorMessage?: string;
}

export type FindingSeverity = "low" | "medium" | "high" | "critical";

export type FindingStatus = "open" | "resolved" | "dismissed";

export interface PdfRegion {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Finding {
  id: string;
  projectId: string;
  documentId: string;
  title: string;
  description: string;
  category: string;
  severity: FindingSeverity;
  status: FindingStatus;
  region: PdfRegion;
}
