"use client";

import Link from "next/link";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFetch } from "@/lib/use-fetch";
import type { Project } from "@/lib/types";

export default function ProjectsPage() {
  const { data, loading, error, reload } = useFetch<{ projects: Project[] }>(
    "/api/projects",
  );

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="mb-6 text-xl font-semibold text-zinc-100">Projects</h1>

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && data && data.projects.length === 0 && (
        <EmptyState
          title="No projects yet"
          description="Projects you create will show up here with their current status."
        />
      )}

      {!loading && !error && data && data.projects.length > 0 && (
        <ul className="space-y-3">
          {data.projects.map((project) => (
            <li key={project.id}>
              <Link
                href={`/projects/${project.id}/upload`}
                className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-5 py-4 transition-colors hover:border-zinc-700"
              >
                <div>
                  <p className="font-medium text-zinc-100">{project.name}</p>
                  <p className="text-sm text-zinc-500">
                    {project.documentCount} documents · {project.findingCount} findings
                  </p>
                </div>
                <ProjectStatusBadge status={project.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
