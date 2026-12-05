import { cn } from "../lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  size = "md",
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const tileClasses =
    size === "sm"
      ? "h-7 w-7 rounded-[8px] p-1"
      : size === "lg"
        ? "h-10 w-10 rounded-[11px] p-1.5"
        : "h-8 w-8 rounded-[9px] p-1.5";

  const textClasses =
    size === "sm"
      ? "text-[15px]"
      : size === "lg"
        ? "text-[19px]"
        : "text-[16px]";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center bg-[#6c47ff] shadow-hairline shrink-0",
          tileClasses
        )}
      >
        <img
          src="/logo-mark.png"
          alt="BeverlyFlow"
          className="h-full w-full object-contain"
        />
      </span>
      {showWordmark && (
        <span className={cn("font-bold tracking-tight text-[#0d0d0d]", textClasses)}>
          BeverlyFlow
        </span>
      )}
    </span>
  );
}
