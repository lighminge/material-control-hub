import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "clay-pill inline-flex items-center border px-3 py-1 text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-white/40 bg-gradient-to-br from-[#f26946] to-[#dc4622] text-primary-foreground",
        secondary:
          "border-white/70 bg-gradient-to-br from-[#fbf6ed] to-[#ece2d2] text-secondary-foreground",
        destructive:
          "border-white/40 bg-gradient-to-br from-[#ef4d58] to-[#d42b38] text-destructive-foreground",
        outline:
          "border-border bg-card text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
