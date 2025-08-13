import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DayPicker, type DayPickerProps } from 'react-day-picker';
import { cn } from '@/lib/utils';

// Define the mode type
type Mode = 'single' | 'range' | 'multiple';

// Define the Calendar props by extending DayPickerProps
interface CalendarProps extends Omit<DayPickerProps, 'mode' | 'classNames'> {
  className?: string;
  mode?: Mode;
  selected?: Date | undefined;
  onSelect?: (date: Date | undefined) => void;
  // Allow any other props that DayPicker might accept
  [key: string]: any;
}

// Type assertion for the DayPicker component to handle the mode prop
interface CustomDayPickerProps extends Omit<DayPickerProps, 'mode'> {
  mode?: Mode;
}

// Custom components for the calendar navigation
const NavigationIcons = {
  IconLeft: ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
    <ChevronLeft className={cn('h-4 w-4', className)} {...props} />
  ),
  IconRight: ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
    <ChevronRight className={cn('h-4 w-4', className)} {...props} />
  ),
};

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  mode = 'single',
  selected,
  onSelect,
  ...props
}: CalendarProps) {
  // Create a typed props object to pass to DayPicker
  const dayPickerProps: CustomDayPickerProps = {
    mode,
    selected,
    onSelect,
    showOutsideDays,
    classNames: {
      months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
      month: 'space-y-4',
      caption: 'flex justify-center pt-1 relative items-center',
      caption_label: 'text-sm font-medium',
      nav: 'space-x-1 flex items-center',
      nav_button: cn(
        'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50'
      ),
      nav_button_previous: 'absolute left-1',
      nav_button_next: 'absolute right-1',
      table: 'w-full border-collapse space-y-1',
      head_row: 'flex',
      head_cell: 'text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]',
      row: 'flex w-full mt-2',
      cell: 'text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20',
      day: cn(
        'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground h-9 w-9 p-0 font-normal aria-selected:opacity-100',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50'
      ),
      day_selected:
        'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
      day_today: 'bg-accent text-accent-foreground',
      day_outside: 'text-muted-foreground opacity-50',
      day_disabled: 'text-muted-foreground opacity-50',
      day_range_middle: 'aria-selected:bg-accent aria-selected:text-accent-foreground',
      day_hidden: 'invisible',
      ...classNames,
    },
    components: {
      IconPrevious: NavigationIcons.IconLeft,
      IconNext: NavigationIcons.IconRight,
    },
    ...props,
  };

  return (
    <div className={cn('p-3', className)}>
      {/* @ts-ignore - TypeScript doesn't fully understand the mode prop typing */}
      <DayPicker {...dayPickerProps} />
    </div>
  );
}

Calendar.displayName = 'Calendar';

export type { CalendarProps };