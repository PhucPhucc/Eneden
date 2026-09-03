import { CheckIcon } from "lucide-react";

export function StepIndicator({ step }: { step: "form" | "qr" | "cert" }) {
  const steps = ["form", "qr", "cert"] as const;
  const currentIdx = steps.indexOf(step);

  return (
    <div className="mb-6 flex items-center justify-center gap-2">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className={`flex size-7 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
              i <= currentIdx
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {i < currentIdx ? <CheckIcon className="size-3.5" /> : i + 1}
          </div>
          {i < steps.length - 1 && (
            <div
              className={`h-px w-8 transition-all duration-300 ${
                i < currentIdx ? "bg-primary" : "bg-border"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
