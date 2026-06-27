import { Badge } from "@/components/ui/Badge";
import type { ProjectStatus } from "@/lib/types";

const STATUS_CONFIG: Record<ProjectStatus, { label: string; variant: "notStarted" | "inProgress" | "done" }> = {
  not_started: { label: "Not started", variant: "notStarted" },
  in_progress: { label: "In progress", variant: "inProgress" },
  done: { label: "Done", variant: "done" },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const config = STATUS_CONFIG[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
