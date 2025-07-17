import { type ReactNode } from 'react';
import * as React from "react"
import { cn } from "../../lib/utils.js"
const Separator = React.forwardRef(
  ({ className, orientation = "horizontal", decorative = true, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "shrink-0 bg-border",
          orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
          className
        )}
        {...(decorative ? { "aria-hidden": true } : { role: "separator" })}
        {...props}
      />
    )
  }
)
Separator.displayName = "Separator"

export { Separator }
