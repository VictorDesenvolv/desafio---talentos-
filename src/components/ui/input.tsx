import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-lg border border-nu-border bg-white px-4 py-2 text-sm text-nu-text placeholder:text-nu-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nu-purple focus-visible:border-nu-purple transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
