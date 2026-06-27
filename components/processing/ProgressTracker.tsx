import { cn } from "@/lib/cn";
import { PROCESSING_STEPS } from "@/lib/mock-store";

export function ProgressTracker({
  progressPercent,
  currentStep,
}: {
  progressPercent: number;
  currentStep: string;
}) {
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex justify-between text-sm text-zinc-400">
          <span>{currentStep}</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <ol className="space-y-2">
        {PROCESSING_STEPS.map((step) => {
          const reached = progressPercent >= step.thresholdPercent;
          const active = step.label === currentStep;
          return (
            <li
              key={step.label}
              className={cn(
                "flex items-center gap-2 text-sm",
                reached ? "text-zinc-200" : "text-zinc-500",
                active && "font-medium text-indigo-400",
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  reached ? "bg-indigo-500" : "bg-zinc-700",
                )}
              />
              {step.label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
