import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { DayPicker, type DateRange } from 'react-day-picker';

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
  } = useFormContext();

  const error = errors?.[name];
  const hasError = Boolean(error && showError);

  const handleSelect = (date: Date | DateRange | undefined) => {
    if (!date) {
      setValue(name, undefined, { shouldValidate: true });
      onSelect?.(undefined);
      setOpen(false);
      return;
    }

    if (mode === 'range' && 'from' in date) {
      setValue(name, date, { shouldValidate: true });
    } else if (date instanceof Date) {
      setValue(name, date, { shouldValidate: true });
    }

    onSelect?.(date as any);
    if (mode === 'single') {
      setOpen(false);
    }
  };

  const isDateDisabled = (date: Date) => {
    if (disabledPast && date < new Date()) return true;
    if (disabledFuture && date > new Date()) return true;
    if (disabledDates?.some(d => d.getTime() === date.getTime())) return true;
    if (disabledDays?.some(d => d.getTime() === date.getTime())) return true;
    if (disabledBefore && date < disabledBefore) return true;
    if (disabledAfter && date > disabledAfter) return true;
    if (disabledRange?.some(range => date >= range.from && date <= range.to)) return true;
    if (disabledWeekDays?.includes(date.getDay())) return true;
    if (disabledWeekends && (date.getDay() === 0 || date.getDay() === 6)) return true;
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
                {mode === 'range' ? (
                  <DayPicker
                    mode="range"
                    selected={field.value as DateRange | undefined}
                    onSelect={handleSelect}
                    disabled={isDateDisabled}
                    defaultMonth={
                      field.value && (field.value as DateRange)?.from
                        ? (field.value as DateRange).from
                        : new Date()
                    }
                    required={false}
                    className="rounded-md border"
                    classNames={{
                      months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
                      month: 'space-y-4',
                      caption: 'flex justify-center pt-1 relative items-center',
                      caption_label: 'text-sm font-medium',
                      nav: 'space-x-1 flex items-center',
                      nav_button: 'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 border rounded-md',
                      nav_button_previous: 'absolute left-1',
                      nav_button_next: 'absolute right-1',
                      table: 'w-full border-collapse space-y-1',
                      head_row: 'flex',
                      head_cell: 'text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]',
                      row: 'flex w-full mt-2',
                      cell: 'h-9 w-9 text-center text-sm p-0 relative',
                      day: 'h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-accent hover:text-accent-foreground rounded-md',
                      day_range_end: 'day-range-end',
                      day_selected: 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
                      day_today: 'bg-accent text-accent-foreground',
                      day_outside: 'text-muted-foreground opacity-50',
                      day_disabled: 'text-muted-foreground opacity-50',
                      day_hidden: 'invisible',
                    }}
                    footer={
                      <div className="mt-2 flex justify-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            field.onChange(undefined);
                            onSelect?.(undefined);
                          }}
                        >
                          Limpar
                        </Button>
                      </div>
                    }
                  />
                ) : (
                  <DayPicker
                    mode="single"
                    selected={field.value ? new Date(field.value as string) : undefined}
                    onSelect={handleSelect}
                    disabled={isDateDisabled}
                    defaultMonth={
                      field.value
                        ? new Date(field.value as string)
                        : new Date()
                    }
                    className="rounded-md border"
                    classNames={{
                      months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
                      month: 'space-y-4',
                      caption: 'flex justify-center pt-1 relative items-center',
                      caption_label: 'text-sm font-medium',
                      nav: 'space-x-1 flex items-center',
                      nav_button: 'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 border rounded-md',
                      nav_button_previous: 'absolute left-1',
                      nav_button_next: 'absolute right-1',
                      table: 'w-full border-collapse space-y-1',
                      head_row: 'flex',
                      head_cell: 'text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]',
                      row: 'flex w-full mt-2',
                      cell: 'h-9 w-9 text-center text-sm p-0 relative',
                      day: 'h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-accent hover:text-accent-foreground rounded-md',
                      day_selected: 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
                      day_today: 'bg-accent text-accent-foreground',
                      day_outside: 'text-muted-foreground opacity-50',
                      day_disabled: 'text-muted-foreground opacity-50',
                      day_hidden: 'invisible',
                    }}
                  />
                )}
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
