import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("placeholder-wave", className)}
      {...props}
    />
  );
}

export { Skeleton };
