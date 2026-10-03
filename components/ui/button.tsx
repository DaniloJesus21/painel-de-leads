import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "icon";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary-container text-on-primary hover:bg-primary shadow-sm active:scale-[0.98]",
  secondary:
    "bg-surface-container-lowest text-on-surface shadow-sm ring-1 ring-outline-variant/40 hover:bg-surface-container-low",
  ghost: "text-secondary hover:bg-surface-container hover:text-on-surface",
  danger: "text-error hover:bg-error-container",
  success: "bg-surface-container-low text-tertiary hover:bg-tertiary-fixed",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-label-sm gap-1.5",
  md: "h-10 px-4 text-label-md gap-2",
  icon: "h-9 w-9 justify-center",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-lg font-medium transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:ring-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
