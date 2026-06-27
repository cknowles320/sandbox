import Link from "next/link";

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { projectId: string };
}) {
  const tabs = [
    { href: `/projects/${params.projectId}/upload`, label: "Upload" },
    { href: `/projects/${params.projectId}/processing`, label: "Processing" },
    { href: `/projects/${params.projectId}/findings`, label: "Findings" },
  ];

  return (
    <div>
      <header className="border-b border-zinc-800 px-6 py-4">
        <Link href="/projects" className="text-sm text-zinc-500 hover:text-zinc-300">
          ← Projects
        </Link>
        <nav className="mt-3 flex gap-4">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className="text-sm font-medium text-zinc-300 hover:text-white"
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}
