import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-red-600 text-white shadow-xs hover:bg-red-700",
        secondary:
          "border-transparent bg-gray-100 text-gray-900 hover:bg-gray-200",
        destructive:
          "border-transparent bg-red-700 text-white shadow-xs hover:bg-red-800",
        outline: "text-gray-950 border-gray-300",
        success:
          "border border-green-300 bg-green-100 text-green-900",
        warning:
          "border border-amber-300 bg-amber-100 text-amber-950",
        info:
          "border border-blue-300 bg-blue-100 text-blue-950",
        purple:
          "border border-purple-300 bg-purple-100 text-purple-950",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge }
