import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
interface FormDatePickerProps {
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
  fromDate?: Date;
  toDate?: Date;
  fromMonth?: Date;
  toMonth?: Date;
  fromDay?: Date;
  toDay?: Date;
  captionLayout?: 'dropdown' | 'buttons' | 'dropdown-buttons';
  showYearNavigation?: boolean;
  mode?: 'single' | 'multiple' | 'range' | 'default';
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
  fromDate,
  toDate,
  fromMonth,
  toMonth,
  fromDay,
  toDay,
  captionLayout = 'dropdown',
  showYearNavigation = true,
  mode = 'single',
}: FormDatePickerProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];

  return (
    <div className={cn('space-y-2', containerClassName)}>
      {label && (
        <Label className={labelClassName} required={required}>
          {label}
        </Label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !field.value && 'text-muted-foreground',
                  {
                    'border-destructive focus:ring-destructive': error,
                    'cursor-not-allowed opacity-50': disabled,
                  },
                  className
                )}
                disabled={disabled}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {field.value ? (
                  mode === 'range' && field.value.from && field.value.to ? (
                    <>
                      {format(field.value.from, 'PPP')} -{' '}
                      {format(field.value.to, 'PPP')}
                    </>\n                  ) : mode === 'range' && field.value.from ? (
                    format(field.value.from, 'PPP')
                  ) : (
                    format(field.value, 'PPP')
                  )
                ) : (
                  <span>{placeholder}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode={mode}
                selected={field.value}
                onSelect={field.onChange}
                disabled={disabled}
                initialFocus
                fromYear={fromYear}
                toYear={toYear}
                fromDate={fromDate}
                toDate={toDate}
                fromMonth={fromMonth}
                toMonth={toMonth}
                fromDay={fromDay}
                toDay={toDay}
                captionLayout={captionLayout}
                className="rounded-md border"
                {...(showYearNavigation && {
                  captionLayout: 'dropdown-buttons',
                })}
              />
            </PopoverContent>
          </Popover>
        )}
      />
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {showError && error?.message && (
        <p className="text-sm font-medium text-destructive">
          {error.message.toString()}
        </p>
      )}
    </div>
  );
}
