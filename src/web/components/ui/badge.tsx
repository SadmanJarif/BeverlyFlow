import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#f2efff] text-[#6c47ff] border border-[#e7e1ff]",
        secondary: "bg-[#f4f4f6] text-[#6b6b73] border border-[#ebebeb]",
        success: "bg-[#ecfdf3] text-[#15803d] border border-[#bbf7d0]",
        warning: "bg-[#fffbeb] text-[#b45309] border border-[#fde68a]",
        destructive: "bg-[#fef2f2] text-[#b91c1c] border border-[#fecaca]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
