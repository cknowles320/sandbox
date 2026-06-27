import type {
  Finding,
  ProcessingJob,
  ProcessingStep,
  Project,
  ProjectDocument,
} from "./types";

export const PROCESSING_STEPS: ProcessingStep[] = [
  { label: "Extracting text", thresholdPercent: 25 },
  { label: "Detecting tags", thresholdPercent: 50 },
  { label: "Analyzing findings", thresholdPercent: 85 },
  { label: "Finalizing report", thresholdPercent: 100 },
];

interface Store {
  projects: Project[];
  documents: ProjectDocument[];
  jobs: ProcessingJob[];
  findings: Finding[];
}

const seedDocuments: ProjectDocument[] = [
  {
    id: "doc-1",
    projectId: "proj-1",
    fileName: "vendor-agreement.pdf",
    tags: ["contract"],
    sizeBytes: 482_300,
    pageCount: 3,
    pdfUrl: "/sample-documents/sample.pdf",
    status: "processed",
    uploadedAt: "2026-06-20T14:02:00.000Z",
  },
  {
    id: "doc-2",
    projectId: "proj-1",
    fileName: "q2-invoice-batch.pdf",
    tags: ["invoice", "compliance"],
    sizeBytes: 215_900,
    pageCount: 2,
    pdfUrl: "/sample-documents/sample.pdf",
    status: "processed",
    uploadedAt: "2026-06-21T09:30:00.000Z",
  },
];

const seedFindings: Finding[] = [
  {
    id: "find-1",
    projectId: "proj-1",
    documentId: "doc-1",
    title: "Missing termination clause",
    description:
      "The agreement does not specify a termination-for-convenience clause, which is required by the standard contract checklist.",
    category: "Contract terms",
    severity: "high",
    status: "open",
    region: { page: 1, x: 0.1, y: 0.15, width: 0.55, height: 0.08 },
  },
  {
    id: "find-2",
    projectId: "proj-1",
    documentId: "doc-1",
    title: "Auto-renewal without notice window",
    description:
      "Section 4.2 auto-renews annually but does not define a notice window for opting out.",
    category: "Contract terms",
    severity: "medium",
    status: "open",
    region: { page: 1, x: 0.1, y: 0.42, width: 0.6, height: 0.1 },
  },
  {
    id: "find-3",
    projectId: "proj-1",
    documentId: "doc-2",
    title: "Tax ID does not match vendor record",
    description:
      "The tax identification number on this invoice differs from the one on file for this vendor.",
    category: "Compliance",
    severity: "critical",
    status: "open",
    region: { page: 1, x: 0.55, y: 0.08, width: 0.35, height: 0.06 },
  },
  {
    id: "find-4",
    projectId: "proj-1",
    documentId: "doc-2",
    title: "Line item total mismatch",
    description: "Sum of line items does not equal the stated invoice total by $42.00.",
    category: "Data quality",
    severity: "low",
    status: "resolved",
    region: { page: 2, x: 0.1, y: 0.6, width: 0.5, height: 0.12 },
  },
];

const store: Store = {
  projects: [
    {
      id: "proj-1",
      name: "Northwind Vendor Audit",
      status: "in_progress",
      documentCount: seedDocuments.length,
      findingCount: seedFindings.length,
      updatedAt: "2026-06-21T09:30:00.000Z",
    },
    {
      id: "proj-2",
      name: "Q3 Compliance Sweep",
      status: "not_started",
      documentCount: 0,
      findingCount: 0,
      updatedAt: "2026-06-18T11:00:00.000Z",
    },
  ],
  documents: seedDocuments,
  jobs: [],
  findings: seedFindings,
};

export function listProjects(): Project[] {
  return store.projects;
}

export function getProject(projectId: string): Project | undefined {
  return store.projects.find((p) => p.id === projectId);
}

export function listDocuments(projectId: string): ProjectDocument[] {
  return store.documents.filter((d) => d.projectId === projectId);
}

export function addDocument(doc: ProjectDocument): void {
  store.documents.push(doc);
  const project = getProject(doc.projectId);
  if (project) {
    project.documentCount = listDocuments(doc.projectId).length;
  }
}

export function startProcessingJob(
  projectId: string,
  documentIds: string[],
): ProcessingJob {
  const job: ProcessingJob = {
    id: `job-${Date.now()}`,
    projectId,
    documentIds,
    status: "running",
    startedAt: new Date().toISOString(),
    durationMs: 8000,
  };
  store.jobs.push(job);
  documentIds.forEach((id) => {
    const doc = store.documents.find((d) => d.id === id);
    if (doc) doc.status = "processing";
  });
  return job;
}

export function getJob(jobId: string): ProcessingJob | undefined {
  return store.jobs.find((j) => j.id === jobId);
}

export function getLatestJobForProject(projectId: string): ProcessingJob | undefined {
  return [...store.jobs].reverse().find((j) => j.projectId === projectId);
}

export function listFindings(projectId: string): Finding[] {
  return store.findings.filter((f) => f.projectId === projectId);
}

export function getFinding(findingId: string): Finding | undefined {
  return store.findings.find((f) => f.id === findingId);
}

export function updateFindingStatus(
  findingId: string,
  status: Finding["status"],
): Finding | undefined {
  const finding = getFinding(findingId);
  if (finding) finding.status = status;
  return finding;
}

export function getDocument(documentId: string): ProjectDocument | undefined {
  return store.documents.find((d) => d.id === documentId);
}

export interface JobProgress {
  job: ProcessingJob;
  progressPercent: number;
  currentStep: string;
}

export function getJobProgress(job: ProcessingJob): JobProgress {
  if (job.status === "completed" || job.status === "error") {
    return {
      job,
      progressPercent: job.status === "completed" ? 100 : 0,
      currentStep:
        job.status === "completed"
          ? "Done"
          : job.errorMessage ?? "Failed",
    };
  }

  const elapsedMs = Date.now() - new Date(job.startedAt).getTime();
  const rawPercent = Math.min(100, (elapsedMs / job.durationMs) * 100);
  const step =
    PROCESSING_STEPS.find((s) => rawPercent <= s.thresholdPercent) ??
    PROCESSING_STEPS[PROCESSING_STEPS.length - 1];

  if (rawPercent >= 100) {
    job.status = "completed";
    job.documentIds.forEach((id) => {
      const doc = getDocument(id);
      if (doc) doc.status = "processed";
    });
    return { job, progressPercent: 100, currentStep: "Done" };
  }

  return { job, progressPercent: Math.round(rawPercent), currentStep: step.label };
}
