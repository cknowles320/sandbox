"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";

export function UploadDropzone({
  file,
  onFileSelected,
}: {
  file: File | null;
  onFileSelected: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFiles(files: FileList | null) {
    const selected = files?.[0];
    if (!selected) return;
    if (selected.type !== "application/pdf") {
      onFileSelected(null);
      return;
    }
    onFileSelected(selected);
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors",
        isDragging ? "border-indigo-500 bg-indigo-500/5" : "border-zinc-700",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {file ? (
        <p className="text-sm font-medium text-zinc-100">{file.name}</p>
      ) : (
        <>
          <p className="text-sm font-medium text-zinc-300">
            Drop a PDF here or click to browse
          </p>
          <p className="text-xs text-zinc-500">PDF files only</p>
        </>
      )}
    </div>
  );
}
