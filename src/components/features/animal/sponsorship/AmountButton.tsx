import { motion } from "motion/react";

export function AmountButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
        selected
          ? "bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105"
          : "bg-muted text-foreground hover:bg-muted/70"
      }`}
    >
      {label}
      {selected && (
        <motion.div
          layoutId="amount-selected"
          className="absolute inset-0 rounded-xl ring-2 ring-primary/50"
          transition={{ duration: 0.2 }}
        />
      )}
    </button>
  );
}
