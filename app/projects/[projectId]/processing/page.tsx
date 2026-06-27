"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ProgressTracker } from "@/components/processing/ProgressTracker";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { JobProgress } from "@/lib/mock-store";

type LoadState = "loading" | "idle" | "error";

export default function ProcessingPage({
  params,
}: {
  params: { projectId: string };
}) {
  const [progress, setProgress] = useState<JobProgress | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const fetchProgress = useCallback(async () => {
    const res = await fetch(`/api/projects/${params.projectId}/processing`);
    if (res.status === 404) {
      setProgress(null);
      setState("idle");
      return;
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? "Failed to load processing status");
    }
    setProgress(await res.json());
    setState("idle");
  }, [params.projectId]);

  useEffect(() => {
    fetchProgress().catch((err) => {
      setError(err.message);
      setState("error");
    });
  }, [fetchProgress]);

  useEffect(() => {
    if (!progress || progress.job.status === "completed" || progress.job.status === "error") {
      return;
    }
    const interval = setInterval(() => {
      fetchProgress().catch((err) => {
        setError(err.message);
        setState("error");
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [progress, fetchProgress]);

  async function startJob() {
    setStarting(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${params.projectId}/processing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to start processing");
      }
      await fetchProgress();
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    } finally {
      setStarting(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-10">
      <h1 className="mb-6 text-lg font-semibold text-zinc-100">Processing</h1>

      {state === "loading" && <Skeleton className="h-32 w-full" />}

      {state === "error" && <ErrorState message={error ?? undefined} onRetry={() => fetchProgress().catch(() => {})} />}

      {state === "idle" && !progress && (
        <EmptyState
          title="No processing job has run yet"
          description="Start processing to extract findings from your uploaded documents."
          action={
            <Button onClick={startJob} disabled={starting}>
              {starting ? "Starting…" : "Start processing"}
            </Button>
          }
        />
      )}

      {state === "idle" && progress && (
        <div className="space-y-6">
          <ProgressTracker
            progressPercent={progress.progressPercent}
            currentStep={progress.currentStep}
          />
          {progress.job.status === "completed" && (
            <Link href={`/projects/${params.projectId}/findings`}>
              <Button>View findings</Button>
            </Link>
          )}
          {progress.job.status === "error" && (
            <ErrorState message={progress.currentStep} onRetry={startJob} />
          )}
        </div>
      )}
    </main>
  );
}
