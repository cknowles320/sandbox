"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function ExportMenu({ projectId }: { projectId: string }) {
  const [downloading, setDownloading] = useState<"pdf" | "xlsx" | null>(null);

  async function download(format: "pdf" | "xlsx") {
    setDownloading(format);
    try {
      const res = await fetch(`/api/projects/${projectId}/export?format=${format}`);
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `findings.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        variant="secondary"
        onClick={() => download("xlsx")}
        disabled={downloading !== null}
      >
        {downloading === "xlsx" ? "Exporting…" : "Export Excel"}
      </Button>
      <Button
        variant="secondary"
        onClick={() => download("pdf")}
        disabled={downloading !== null}
      >
        {downloading === "pdf" ? "Exporting…" : "Export PDF"}
      </Button>
    </div>
  );
}
