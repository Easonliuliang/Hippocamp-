import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-pill border font-semibold transition-colors transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-soft active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-[pressed=true]:ring-2 aria-[pressed=true]:ring-brand-soft aria-[pressed=true]:ring-offset-2 aria-[pressed=true]:ring-offset-bg-soft aria-[invalid=true]:border-text-danger aria-[invalid=true]:text-text-danger",
  {
    variants: {
      variant: {
        primary:
          "border-brand-primary/60 bg-brand-primary text-bg-base shadow-glowBlue hover:bg-brand-strong hover:shadow-glowBlue active:bg-brand-strong disabled:border-brand-primary/30 disabled:bg-brand-soft disabled:text-text-muted disabled:shadow-none",
        ghost:
          "border-transparent bg-transparent text-text-primary hover:bg-surface-card/60 hover:text-text-primary active:bg-surface-card/80 disabled:border-transparent disabled:bg-transparent disabled:text-text-muted",
        outline:
          "border-surface-stroke/80 bg-transparent text-text-primary hover:border-brand-primary/60 hover:bg-surface-card/50 hover:text-brand-primary active:bg-brand-soft/30 disabled:border-surface-stroke/60 disabled:bg-transparent disabled:text-text-muted",
        danger:
          "border-text-danger/70 bg-bg-glowRed text-text-danger hover:border-text-danger hover:bg-text-danger/10 hover:text-text-danger active:bg-text-danger/20 disabled:border-text-danger/30 disabled:bg-transparent disabled:text-text-muted",
        neon:
          "border-transparent bg-[var(--brand)] text-black !rounded-xl neon hover:bg-[var(--brand-hover)] hover:neon-lg focus-visible:neon-lg disabled:border-transparent disabled:bg-[var(--brand)]/60 disabled:text-black/60 disabled:shadow-none"
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-5 text-base",
        icon: "h-10 w-10 rounded-full p-0"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md"
    }
  }
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, ...props },
  ref
) {
  return (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
});

export type { ButtonProps };
