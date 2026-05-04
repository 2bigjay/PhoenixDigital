import { cn } from "@/lib/utils";
import { type HTMLAttributes, forwardRef } from "react";

const Badge = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { variant?: "default" | "secondary" | "destructive" | "outline" | "success" }>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-gray-950 focus:ring-offset-2 dark:focus:ring-gray-300",
          {
            "border-transparent bg-gray-900 dark:bg-gray-50 text-gray-50 dark:text-gray-900 shadow":
              variant === "default",
            "border-transparent bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-50":
              variant === "secondary",
            "border-transparent bg-red-500 dark:bg-red-900 text-gray-50 dark:text-gray-50 shadow":
              variant === "destructive",
            "text-gray-950 dark:text-gray-50": variant === "outline",
            "border-transparent bg-green-500 dark:bg-green-900 text-gray-50 dark:text-gray-50 shadow":
              variant === "success",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";

export { Badge };
