import { Badge } from "@/components/ui/Badge";
import type { Finding } from "@/lib/types";

export function FindingsTable({
  findings,
  onSelect,
}: {
  findings: Finding[];
  onSelect: (finding: Finding) => void;
}) {
  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b border-zinc-800 text-xs uppercase tracking-wide text-zinc-500">
          <th className="py-2">Finding</th>
          <th className="py-2">Category</th>
          <th className="py-2">Severity</th>
          <th className="py-2">Status</th>
        </tr>
      </thead>
      <tbody>
        {findings.map((finding) => (
          <tr
            key={finding.id}
            onClick={() => onSelect(finding)}
            className="cursor-pointer border-b border-zinc-900 hover:bg-zinc-900/50"
          >
            <td className="py-3 font-medium text-zinc-200">{finding.title}</td>
            <td className="py-3 text-zinc-400">{finding.category}</td>
            <td className="py-3">
              <Badge variant={finding.severity}>{finding.severity}</Badge>
            </td>
            <td className="py-3 capitalize text-zinc-400">{finding.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
