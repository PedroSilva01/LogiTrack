import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export function DateRangePicker({
  className,
  value,
  onChange,
  placeholder = 'Selecione um período',
  align = 'start',
  disabled,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
  placeholder?: string;
  align?: 'start' | 'center' | 'end';
  disabled?: boolean;
}) {
  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={'outline'}
            className={cn(
              'w-full justify-start text-left font-normal',
              !value && 'text-muted-foreground',
              disabled && 'cursor-not-allowed opacity-50'
            )}
            disabled={disabled}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, 'LLL dd, y')} -{' '}
                  {format(value.to, 'LLL dd, y')}
                </>
              ) : (
                format(value.from, 'LLL dd, y')
              )
            ) : (
              <span>{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align={align}>
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={value?.from}
            selected={value}
            onSelect={onChange}
            numberOfMonths={2}
            disabled={disabled}
            {...props}
          />
          {value?.from && (
            <div className="flex items-center justify-end gap-2 p-2 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onChange(undefined)}
                className="h-8"
              >
                Limpar
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

// Helper component for the date range picker with predefined ranges
export function DateRangePickerWithPresets({
  className,
  value,
  onChange,
  ...props
}: React.ComponentProps<typeof DateRangePicker>) {
  const setPresetRange = (days: number) => {
    const today = new Date();
    const from = new Date();
    from.setDate(today.getDate() - days);
    onChange({ from, to: today });
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPresetRange(7)}
          className={cn(
            value?.from &&
              value?.to &&
              value?.from.getTime() ===
                new Date().setDate(new Date().getDate() - 7) &&
              'bg-accent text-accent-foreground'
          )}
        >
          Últimos 7 dias
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPresetRange(30)}
          className={cn(
            value?.from &&
              value?.to &&
              value?.from.getTime() ===
                new Date().setDate(new Date().getDate() - 30) &&
              'bg-accent text-accent-foreground'
          )}
        >
          Últimos 30 dias
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const today = new Date();
            const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
            onChange({ from: firstDay, to: today });
          }}
          className={cn(
            value?.from &&
              value?.to &&
              value?.from.getDate() === 1 &&
              value?.from.getMonth() === new Date().getMonth() &&
              'bg-accent text-accent-foreground'
          )}
        >
          Este mês
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const today = new Date();
            const firstDay = new Date(today.getFullYear(), 0, 1);
            onChange({ from: firstDay, to: today });
          }}
          className={cn(
            value?.from &&
              value?.to &&
              value?.from.getDate() === 1 &&
              value?.from.getMonth() === 0 &&
              'bg-accent text-accent-foreground'
          )}
        >
          Este ano
        </Button>
      </div>
      <DateRangePicker value={value} onChange={onChange} {...props} />
    </div>
  );
}
