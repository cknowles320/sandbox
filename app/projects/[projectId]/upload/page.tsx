"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UploadDropzone } from "@/components/upload/UploadDropzone";
import { TagPicker } from "@/components/upload/TagPicker";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFetch } from "@/lib/use-fetch";
import type { DocumentTag, ProjectDocument } from "@/lib/types";

export default function UploadPage({
  params,
}: {
  params: { projectId: string };
}) {
  const router = useRouter();
  const { data, loading, error, reload } = useFetch<{
    documents: ProjectDocument[];
  }>(`/api/projects/${params.projectId}/documents`);

  const [file, setFile] = useState<File | null>(null);
  const [tags, setTags] = useState<DocumentTag[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!file) return;
    setSubmitting(true);
    setSubmitError(null);

    const formData = new FormData();
    formData.append("file", file);
    tags.forEach((tag) => formData.append("tags", tag));

    try {
      const res = await fetch(`/api/projects/${params.projectId}/documents`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Upload failed");
      }
      setFile(null);
      setTags([]);
      reload();
    } catch (err) {
      setSubmitError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-8 px-6 py-10">
      <section className="space-y-4">
        <h1 className="text-lg font-semibold text-zinc-100">Upload a document</h1>
        <UploadDropzone file={file} onFileSelected={setFile} />
        <TagPicker selected={tags} onChange={setTags} />
        {submitError && <ErrorState message={submitError} onRetry={() => setSubmitError(null)} />}
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => router.push(`/projects/${params.projectId}/processing`)}
          >
            Go to processing
          </Button>
          <Button onClick={handleSubmit} disabled={!file || submitting}>
            {submitting ? "Uploading…" : "Upload"}
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Uploaded documents
        </h2>

        {loading && (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}

        {!loading && error && <ErrorState message={error} onRetry={reload} />}

        {!loading && !error && data && data.documents.length === 0 && (
          <EmptyState
            title="No documents uploaded yet"
            description="Upload a PDF above to tag and process it."
          />
        )}

        {!loading && !error && data && data.documents.length > 0 && (
          <ul className="space-y-2">
            {data.documents.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between rounded-md border border-zinc-800 bg-zinc-900/50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-200">{doc.fileName}</p>
                  <p className="text-xs text-zinc-500">{doc.tags.join(", ") || "No tags"}</p>
                </div>
                <span className="text-xs capitalize text-zinc-500">{doc.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
