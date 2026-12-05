import * as React from "react";
import { cn } from "../../lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-11 w-full rounded-[10px] border border-[#ebebeb] bg-white px-3.5 py-2 text-[14px] text-[#0d0d0d] placeholder:text-[#8a8a93] focus-visible:outline-none focus-visible:border-[#6c47ff] focus-visible:ring-2 focus-visible:ring-[#6c47ff]/15 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[120px] w-full rounded-[10px] border border-[#ebebeb] bg-white px-3.5 py-3 text-[14px] text-[#0d0d0d] placeholder:text-[#8a8a93] focus-visible:outline-none focus-visible:border-[#6c47ff] focus-visible:ring-2 focus-visible:ring-[#6c47ff]/15 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
