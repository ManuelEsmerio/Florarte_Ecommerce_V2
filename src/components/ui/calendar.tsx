

"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { DayPicker, CaptionProps } from "react-day-picker"
import { es } from 'date-fns/locale';
import { addYears, subYears, format, addMonths, subMonths } from 'date-fns';

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  const [month, setMonth] = React.useState<Date>(props.month || props.defaultMonth || new Date());

  React.useEffect(() => {
    if (props.month) {
      setMonth(props.month);
    }
  }, [props.month]);

  const handleMonthChange = (newMonth: Date) => {
    setMonth(newMonth);
    props.onMonthChange?.(newMonth);
  }

  function CustomCaption({ displayMonth }: CaptionProps) {
    const handlePreviousYear = () => handleMonthChange(subYears(displayMonth, 1));
    const handleNextYear = () => handleMonthChange(addYears(displayMonth, 1));
    const handlePreviousMonth = () => handleMonthChange(subMonths(displayMonth, 1));
    const handleNextMonth = () => handleMonthChange(addMonths(displayMonth, 1));
    
    return (
      <div className="flex justify-between items-center w-full px-1">
        <Button onClick={handlePreviousYear} variant="ghost" size="icon" className="h-7 w-7">
            <ChevronsLeft className="h-4 w-4" />
        </Button>
         <Button onClick={handlePreviousMonth} variant="ghost" size="icon" className="h-7 w-7">
            <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 text-center font-bold capitalize text-sm text-foreground">
          {format(displayMonth, 'MMMM yyyy', { locale: es })}
        </div>
         <Button onClick={handleNextMonth} variant="ghost" size="icon" className="h-7 w-7">
            <ChevronRight className="h-4 w-4" />
        </Button>
         <Button onClick={handleNextYear} variant="ghost" size="icon" className="h-7 w-7">
            <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    );
  };


  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-2", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center mb-1",
        caption_label: "text-sm font-medium hidden",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-muted-foreground rounded-md w-8 font-normal text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "h-8 w-8 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          "h-8 w-8 p-0 font-normal aria-selected:opacity-100"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-md",
        day_today: "bg-accent text-accent-foreground rounded-md",
        day_outside:
          "day-outside text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
       components={{
        Caption: CustomCaption,
      }}
      month={month}
      onMonthChange={handleMonthChange}
      locale={es}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
