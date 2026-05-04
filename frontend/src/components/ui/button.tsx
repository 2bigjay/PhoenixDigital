import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-950 dark:focus-visible:ring-gray-300 disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-gray-900 dark:bg-gray-50 text-gray-50 dark:text-gray-900 shadow hover:bg-gray-900/90 dark:hover:bg-gray-50/90":
              variant === "default",
            "bg-red-500 text-gray-50 shadow-sm hover:bg-red-500/90 dark:bg-red-900 dark:text-gray-50 dark:hover:bg-red-900/90":
              variant === "destructive",
            "border border-gray-200 dark:border-gray-800 bg-transparent shadow-sm hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-50":
              variant === "outline",
            "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-50 shadow-sm hover:bg-gray-100/80 dark:hover:bg-gray-800/80":
              variant === "secondary",
            "hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-50":
              variant === "ghost",
            "text-gray-900 dark:text-gray-50 underline-offset-4 hover:underline":
              variant === "link",
            "h-9 px-4 py-2": size === "default",
            "h-8 rounded-md px-3 text-xs": size === "sm",
            "h-10 rounded-md px-8": size === "lg",
            "h-9 w-9": size === "icon",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
