import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "d-flex flex-column flex-lg-row gap-4",
        month: "gap-3",
        caption: "d-flex justify-content-center pt-1 position-relative align-items-center",
        caption_label: "text-sm font-medium",
        nav: "gap-1 d-flex align-items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-7 w-7 bg-transparent p-0 opacity-50",
        ),
        nav_button_previous: "position-absolute start-1",
        nav_button_next: "position-absolute end-1",
        table: "w-100 border-collapse gap-1",
        head_row: "d-flex",
        head_cell:
          "text-muted rounded w-9 font-normal text-80",
        row: "d-flex w-100 mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 position-relative rounded",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal",
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-primary text-primary-foreground",
        day_today: "bg-secondary text-secondary-foreground",
        day_outside:
          "text-muted opacity-50",
        day_disabled: "text-muted opacity-50",
        day_range_middle:
          "bg-secondary text-secondary-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: (props) => {
          if (props.orientation === "left") {
            return <ChevronLeft className="h-4 w-4" />;
          }
          return <ChevronRight className="h-4 w-4" />;
        },
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
