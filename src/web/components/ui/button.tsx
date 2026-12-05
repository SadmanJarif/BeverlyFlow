import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-[14px] font-semibold transition-colors duration-150 ui-focus disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#6c47ff] text-white hover:bg-[#5a36e6]",
        gradient: "btn-gradient",
        secondary: "bg-white text-[#0d0d0d] border border-[#ebebeb] hover:bg-[#f4f4f6]",
        outline: "bg-white text-[#0d0d0d] border border-[#ebebeb] hover:bg-[#faf9ff] hover:border-[#e7e1ff]",
        ghost: "text-[#6b6b73] hover:bg-[#faf9ff] hover:text-[#0d0d0d]",
        destructive: "bg-[#fef2f2] text-[#dc2626] border border-[#fecaca] hover:bg-[#fee2e2]",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-9 px-3.5 text-[13px]",
        lg: "h-12 px-5 text-[15px]",
        icon: "h-9 w-9",
        auto: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
