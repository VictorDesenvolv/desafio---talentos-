import type { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

type PhoneShellProps = PropsWithChildren<{
  className?: string;
  contentClassName?: string;
}>;

export default function PhoneShell({
  children,
  className,
  contentClassName,
}: PhoneShellProps) {
  return (
    <div
      className={cn(
        "min-h-screen bg-white md:flex md:min-h-screen md:items-center md:justify-center md:bg-[radial-gradient(circle_at_top,_#efe7f8_0%,_#f6f1fb_38%,_#ebe3f6_100%)] md:px-6 md:py-8",
        className,
      )}
    >
      <div className="relative w-full min-h-screen bg-white md:min-h-0 md:h-[860px] md:w-[430px] md:overflow-hidden md:rounded-[32px] md:shadow-[0_32px_90px_rgba(28,14,38,0.18)]">
        <div
          className={cn(
            "relative min-h-screen bg-white md:h-full md:min-h-0 md:overflow-y-auto",
            contentClassName,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
