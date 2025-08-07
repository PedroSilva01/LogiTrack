import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

export interface FormDatePickerProps {
  name: string;
  label?: string;
  labelClassName?: string;
  className?: string;
  containerClassName?: string;
  placeholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  showError?: boolean;
  fromYear?: number;
  toYear?: number;
  fromMonth?: Date;
  toMonth?: Date;
  fromDate?: Date;
  toDate?: Date;
  disabledDates?: Date[];
  disabledDays?: Date[];
  disabledBefore?: Date;
  disabledAfter?: Date;
  disabledRange?: { from: Date; to: Date }[];
  disabledWeekDays?: number[];
  disabledWeekends?: boolean;
  disabledPast?: boolean;
  disabledFuture?: boolean;
  mode?: 'single' | 'range' | 'multiple';
  onSelect?: (date: Date | undefined) => void;
}

export function FormDatePicker({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  placeholder = 'Selecione uma data',
  description,
  required,
  disabled,
  showError = true,
  fromYear,
  toYear,
  fromMonth,
  toMonth,
  fromDate,
  toDate,
  disabledDates,
  disabledDays,
  disabledBefore,
  disabledAfter,
  disabledRange,
  disabledWeekDays,
  disabledWeekends = false,
  disabledPast = false,
  disabledFuture = false,
  mode = 'single',
  onSelect,
}: FormDatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const {
    control,
    formState: { errors },
    setValue,
    watch,
  } = useFormContext();

  const value = watch(name);
  const error = errors?.[name];
  const hasError = Boolean(error && showError);

  const handleSelect = (date: Date | undefined) => {
    setValue(name, date, { shouldValidate: true });
    onSelect?.(date);
    if (mode === 'single') {
      setOpen(false);
    }
  };

  const isDateDisabled = (date: Date) => {
    if (disabledPast && date < new Date()) return true;
    if (disabledFuture && date > new Date()) return true;
    if (disabledBefore && date < disabledBefore) return true;
    if (disabledAfter && date > disabledAfter) return true;
    if (disabledWeekends && (date.getDay() === 0 || date.getDay() === 6)) return true;
    if (disabledWeekDays?.includes(date.getDay())) return true;
    if (disabledDates?.some(d => d.toDateString() === date.toDateString())) return true;
    if (disabledDays?.some(d => d.toDateString() === date.toDateString())) return true;
    if (disabledRange?.some(range => date >= range.from && date <= range.to)) return true;
    return false;
  };

  return (
    <div className={cn('space-y-2', containerClassName)}>
      {label && (
        <Label className={labelClassName}>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !field.value && 'text-muted-foreground',
                  hasError && 'border-destructive',
                  className
                )}
                disabled={disabled}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {field.value ? (
                  format(new Date(field.value), 'PPP')
                ) : (
                  <span>{placeholder}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <div className="w-auto p-0">
                <Calendar
                  mode={mode}
                  selected={field.value ? new Date(field.value) : undefined}
                  onDayClick={(day) => handleSelect(day)}
                  disabled={isDateDisabled}
                  initialFocus
                  fromYear={fromYear}
                  toYear={toYear}
                  fromMonth={fromMonth}
                  toMonth={toMonth}
                  fromDate={fromDate}
                  toDate={toDate}
                  defaultMonth={field.value ? new Date(field.value) : undefined}
                  className="rounded-md border"
                  classNames={{
                    months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
                    month: 'space-y-4',
                    caption: 'flex justify-center pt-1 relative items-center',
                    caption_label: 'text-sm font-medium',
                    nav: 'space-x-1 flex items-center',
                    nav_button: 'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100',
                    nav_button_previous: 'absolute left-1',
                    nav_button_next: 'absolute right-1',
                    table: 'w-full border-collapse space-y-1',
                    head_row: 'flex',
                    head_cell: 'text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]',
                    row: 'flex w-full mt-2',
                    cell: 'h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20',
                    day: 'h-9 w-9 p-0 font-normal aria-selected:opacity-100',
                    day_selected: 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
                    day_today: 'bg-accent text-accent-foreground',
                    day_outside: 'text-muted-foreground opacity-50',
                    day_disabled: 'text-muted-foreground opacity-50',
                    day_range_middle: 'aria-selected:bg-accent aria-selected:text-accent-foreground',
                    day_hidden: 'invisible',
                  }}
                />
              </div>
            </PopoverContent>
          </Popover>
        )}
      />
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {hasError && (
        <p className="text-sm font-medium text-destructive">
          {error?.message?.toString()}
        </p>
      )}
    </div>
  );
}
