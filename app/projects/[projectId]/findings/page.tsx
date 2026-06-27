"use client";

import { useState } from "react";
import { FindingsTable } from "@/components/findings/FindingsTable";
import { FindingDetailDrawer } from "@/components/findings/FindingDetailDrawer";
import { ExportMenu } from "@/components/export/ExportMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFetch } from "@/lib/use-fetch";
import type { Finding, ProjectDocument } from "@/lib/types";

export default function FindingsPage({
  params,
}: {
  params: { projectId: string };
}) {
  const findingsResult = useFetch<{ findings: Finding[] }>(
    `/api/projects/${params.projectId}/findings`,
  );
  const documentsResult = useFetch<{ documents: ProjectDocument[] }>(
    `/api/projects/${params.projectId}/documents`,
  );

  const [selected, setSelected] = useState<Finding | null>(null);

  const loading = findingsResult.loading || documentsResult.loading;
  const error = findingsResult.error ?? documentsResult.error;

  async function handleStatusChange(status: Finding["status"]) {
    if (!selected) return;
    const res = await fetch(
      `/api/projects/${params.projectId}/findings/${selected.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      },
    );
    if (res.ok) {
      const { finding } = await res.json();
      setSelected(finding);
      findingsResult.reload();
    }
  }

  const documentById = new Map(
    documentsResult.data?.documents.map((doc) => [doc.id, doc]) ?? [],
  );

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-100">Findings</h1>
        <ExportMenu projectId={params.projectId} />
      </div>

      {loading && (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={() => {
            findingsResult.reload();
            documentsResult.reload();
          }}
        />
      )}

      {!loading && !error && findingsResult.data?.findings.length === 0 && (
        <EmptyState
          title="No findings yet"
          description="Findings will appear here once a processing job finishes."
        />
      )}

      {!loading && !error && (findingsResult.data?.findings.length ?? 0) > 0 && (
        <FindingsTable
          findings={findingsResult.data!.findings}
          onSelect={setSelected}
        />
      )}

      {selected && documentById.get(selected.documentId) && (
        <FindingDetailDrawer
          finding={selected}
          pdfUrl={documentById.get(selected.documentId)!.pdfUrl}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </main>
  );
}
