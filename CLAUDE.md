# CLAUDE.md

Guidance for AI assistants (and humans) working in this repository.

## What this is

A Next.js (App Router) + TypeScript scaffold for "Application and Delivery" — a
document upload, processing, and findings-review tool. The flow per project is:

1. **Upload + tag** a PDF (`/projects/[projectId]/upload`)
2. **Process** it with live progress (`/projects/[projectId]/processing`)
3. **Review findings** extracted from the document, inspecting the exact source
   PDF region behind each finding (`/projects/[projectId]/findings`)
4. **Export** a findings report as PDF or Excel

This was scaffolded to match a product board with these tracked screens:
projects list, upload+tag, processing, findings review, finding detail drawer
(with PDF region rendering), report export, and empty/loading/error states for
every screen. All of the above exist in this repo; there is no real backend —
data lives in an in-memory mock store (see below) so the UI and API contracts
are real and demoable, but nothing persists across a server restart.

## Stack

- **Next.js 14** App Router, **TypeScript**, **Tailwind CSS**
- **pdfjs-dist** for in-browser PDF rendering (used to draw the highlighted
  source region in the finding detail drawer)
- **exceljs** / **pdf-lib** for generating real `.xlsx` / `.pdf` export files
- No database, no auth, no real file storage — see "Mock data layer" below

## Directory structure

```
app/
  projects/page.tsx                       Projects list screen
  projects/[projectId]/layout.tsx         Tab nav (Upload / Processing / Findings)
  projects/[projectId]/upload/page.tsx    Upload + tag screen
  projects/[projectId]/processing/page.tsx Processing screen (polls job progress)
  projects/[projectId]/findings/page.tsx  Findings review screen + detail drawer
  api/projects/...                        Route handlers backing all of the above

components/
  ui/            Shared primitives: Badge, Button, Spinner, Skeleton,
                 EmptyState, ErrorState — every screen is built from these
  projects/      ProjectStatusBadge
  upload/        UploadDropzone, TagPicker
  processing/    ProgressTracker
  findings/      FindingsTable, FindingDetailDrawer, PdfRegionViewer
  export/        ExportMenu (downloads xlsx/pdf from the export API)

lib/
  types.ts       Domain types: Project, ProjectDocument, ProcessingJob, Finding
  mock-store.ts  In-memory data + all "business logic" (seed data, job
                 progress derivation, CRUD helpers)
  use-fetch.ts   Tiny client-side fetch hook returning {data, loading, error, reload}
  cn.ts          clsx wrapper for conditional classNames

scripts/
  generate-sample-pdf.ts   Regenerates public/sample-documents/sample.pdf
  copy-pdf-worker.mjs      Copies pdfjs-dist's worker into public/ (runs via postinstall)

public/
  pdf.worker.min.mjs           pdf.js worker, served as a static asset
  sample-documents/sample.pdf  Demo PDF used by every seeded document
```

## Development workflow

```bash
npm install      # also runs postinstall -> copies the pdf.js worker into public/
npm run dev      # http://localhost:3000 (redirects to /projects)
npm run build    # production build; also runs typecheck + lint
npm run lint
```

There are no automated tests yet. Verify changes by running `npm run build`
(catches type errors) and exercising the screen in the browser — most pages
are client components with real fetch calls against the API routes below, not
just static markup.

## Mock data layer (`lib/mock-store.ts`)

All API routes read/write a single in-memory `store` object (projects,
documents, jobs, findings). It is seeded with one in-progress project
(`proj-1`, with 2 documents and 4 findings) and one empty not-started project
(`proj-2`). State resets whenever the dev server restarts.

When replacing this with a real backend, the seam is exactly the exported
functions in `mock-store.ts` (`listProjects`, `addDocument`,
`startProcessingJob`, `getJobProgress`, `listFindings`, etc.) — route handlers
under `app/api/**` only call these functions and never touch the store
directly. Swap the implementations there; route handlers and the client
should not need to change.

Processing progress is **derived, not ticked**: `getJobProgress` computes
percent complete from `Date.now() - job.startedAt` against a fixed
`durationMs`, rather than running a timer server-side. This keeps it correct
under Next.js's per-request route handler model (no long-lived process to run
a `setInterval` in). Pages poll `GET /api/projects/[id]/processing` every
second on the client to show "live" progress.

## Key conventions

- **Every data-driven screen handles four states explicitly**: loading
  (`Skeleton`), error (`ErrorState` + retry), empty (`EmptyState`), and
  populated. Don't add a new fetch-backed screen without all four — copy the
  pattern from `app/projects/[projectId]/upload/page.tsx`, which fetches via
  `useFetch` and branches on `loading` / `error` / `data.length === 0`.
- **`useFetch<T>(url)`** (`lib/use-fetch.ts`) is the standard way to load data
  client-side. It returns `{ data, loading, error, reload }`. Use it instead
  of hand-rolling `useEffect` + `useState` fetch boilerplate.
- **Route handlers are thin**: parse the request, call a `mock-store`
  function, return JSON (or a binary `NextResponse` for exports). Put
  validation/derivation logic in `mock-store.ts`, not in the route file.
- **PDF region coordinates are normalized** (`x`, `y`, `width`, `height` in
  `[0, 1]`, relative to the page) on `Finding.region`, not pixel values. This
  is what lets `PdfRegionViewer` overlay a highlight regardless of render
  scale — it renders the page at a fixed scale, reads the resulting canvas
  size, and multiplies normalized coords by that size. If you add a UI to
  *capture* regions, store them normalized for the same reason.
- **The pdf.js worker is a static file, not a bundled module.** Don't switch
  `PdfRegionViewer`'s `workerSrc` back to the `new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url)`
  pattern — Next.js's production Terser pass fails to minify that worker
  bundle (`'import'/'export' cannot be used outside of module code`). The
  working setup serves it from `public/pdf.worker.min.mjs` (kept in sync via
  `scripts/copy-pdf-worker.mjs`, wired to `postinstall`) and points
  `GlobalWorkerOptions.workerSrc` at that static path.
- **Tailwind only, dark theme by default** (`app/globals.css` sets a dark
  background). Severity/status colors are centralized in
  `components/ui/Badge.tsx`'s `VARIANT_CLASSES` map — add new variants there
  rather than inlining color classes elsewhere.
- **All uploaded documents currently render the same seeded PDF**
  (`/sample-documents/sample.pdf`) regardless of the file the user actually
  uploads — the upload route accepts and validates the file but doesn't store
  it. This is a deliberate scaffold shortcut, not a bug; wiring real file
  storage is the next real piece of work, not a fix.
