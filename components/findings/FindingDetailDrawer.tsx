"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PdfRegionViewer } from "./PdfRegionViewer";
import type { Finding } from "@/lib/types";

export function FindingDetailDrawer({
  finding,
  pdfUrl,
  onClose,
  onStatusChange,
}: {
  finding: Finding;
  pdfUrl: string;
  onClose: () => void;
  onStatusChange: (status: Finding["status"]) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
      <div
        className="h-full w-full max-w-lg overflow-y-auto bg-zinc-950 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-100">{finding.title}</h2>
            <div className="mt-2 flex gap-2">
              <Badge variant={finding.severity}>{finding.severity}</Badge>
              <Badge variant="neutral">{finding.category}</Badge>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            ✕
          </button>
        </div>

        <p className="mb-6 text-sm text-zinc-400">{finding.description}</p>

        <div className="mb-6">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Source location
          </h3>
          <PdfRegionViewer pdfUrl={pdfUrl} region={finding.region} />
        </div>

        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => onStatusChange("resolved")}
            disabled={finding.status === "resolved"}
          >
            Mark resolved
          </Button>
          <Button
            variant="ghost"
            onClick={() => onStatusChange("dismissed")}
            disabled={finding.status === "dismissed"}
          >
            Dismiss
          </Button>
        </div>
      </div>
    </div>
  );
}
