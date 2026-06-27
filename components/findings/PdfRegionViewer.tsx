"use client";

import { useEffect, useRef, useState } from "react";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import type { PdfRegion } from "@/lib/types";

type Status = "loading" | "ready" | "error";

export function PdfRegionViewer({
  pdfUrl,
  region,
}: {
  pdfUrl: string;
  region: PdfRegion;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    let cancelled = false;

    async function render() {
      setStatus("loading");
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const doc = await pdfjsLib.getDocument(pdfUrl).promise;
        const page = await doc.getPage(region.page);
        const viewport = page.getViewport({ scale: 1.4 });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext("2d");
        if (!context) return;

        await page.render({ canvasContext: context, viewport }).promise;
        if (cancelled) return;
        setCanvasSize({ width: viewport.width, height: viewport.height });
        setStatus("ready");
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message);
          setStatus("error");
        }
      }
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [pdfUrl, region.page]);

  if (status === "error") {
    return <ErrorState message={error ?? "Failed to render PDF"} />;
  }

  return (
    <div className="relative inline-block">
      {status === "loading" && (
        <div className="flex h-64 w-80 items-center justify-center">
          <Spinner />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={status === "loading" ? "hidden" : "rounded border border-zinc-800"}
      />
      {status === "ready" && (
        <div
          className="pointer-events-none absolute border-2 border-amber-400 bg-amber-400/20"
          style={{
            left: region.x * canvasSize.width,
            top: region.y * canvasSize.height,
            width: region.width * canvasSize.width,
            height: region.height * canvasSize.height,
          }}
        />
      )}
    </div>
  );
}
