import type { IconType } from "react-icons";
import { MdArrowOutward } from "react-icons/md";

type KpiCardProps = {
  label: string;
  value: string;
  hint?: string;
  Icon: IconType;
  accent?: "primary" | "success" | "warning" | "error" | "neutral";
};

const ACCENT_CLASS: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
  neutral: "text-base-content",
};

export function KpiCard({
  label,
  value,
  hint,
  Icon,
  accent = "primary",
}: KpiCardProps) {
  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-base-content/60">
          {label}
        </span>
        <Icon className={`h-5 w-5 ${ACCENT_CLASS[accent]}`} />
      </div>
      <p className={`mt-3 text-2xl font-extrabold ${ACCENT_CLASS[accent]}`}>
        {value}
      </p>
      {hint && (
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-base-content/60">
          <MdArrowOutward className="h-3 w-3" />
          {hint}
        </p>
      )}
    </div>
  );
}
