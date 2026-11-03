import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-center font-sans max-sm:whitespace-normal text-sm font-medium tracking-wide transition-[color,background-color,border-color,box-shadow,translate] duration-300 ease-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-300 mouse:hover:[&_.lucide-arrow-right]:translate-x-1",
  {
    variants: {
      variant: {
        primary: "bg-cocoa text-ivory hover:bg-cocoa-dark mouse:hover:-translate-y-0.5 mouse:hover:shadow-[0_12px_24px_-12px_rgba(121,92,80,0.7)] active:translate-y-0",
        secondary: "border border-cocoa text-cocoa bg-transparent hover:bg-cocoa hover:text-ivory mouse:hover:-translate-y-0.5 active:translate-y-0",
        soft: "bg-blush-soft text-ink hover:bg-blush",
        ghost: "text-ink hover:bg-blush-soft",
        link: "text-cocoa underline-offset-4 hover:underline px-0 min-h-0 py-0",
        light: "bg-ivory text-ink hover:bg-cream",
      },
      size: {
        sm: "min-h-9 py-1.5 px-4 rounded-full",
        md: "min-h-11 py-2.5 px-6 rounded-full",
        lg: "min-h-12 py-3 px-6 sm:px-8 rounded-full text-[0.95rem]",
        icon: "size-10 rounded-full",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={asChild ? undefined : disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading && <Loader2 className="animate-spin" aria-hidden />}
            {children}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
