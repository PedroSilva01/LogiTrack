import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface FormComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
  [key: string]: any;
}

export interface FormComboboxProps {
  name: string;
  label?: string;
  labelClassName?: string;
  className?: string;
  containerClassName?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  showError?: boolean;
  options: FormComboboxOption[];
  multiple?: boolean;
  notFoundText?: string;
  maxSelected?: number;
  onSearch?: (query: string) => void;
}

export function FormCombobox({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  placeholder = 'Selecione uma opção',
  searchPlaceholder = 'Buscar...',
  description,
  required,
  disabled,
  showError = true,
  options,
  multiple = false,
  notFoundText = 'Nenhum resultado encontrado.',
  maxSelected,
  onSearch,
}: FormComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  const filteredOptions = React.useMemo(() => {
    if (!searchQuery) return options;

    const query = searchQuery.toLowerCase();
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        option.value.toLowerCase().includes(query) ||
        Object.entries(option).some(
          ([key, value]) =>
            key !== 'value' &&
            key !== 'label' &&
            key !== 'disabled' &&
            String(value).toLowerCase().includes(query)
        )
    );
  }, [options, searchQuery]);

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
        render={({ field }) => {
          const selectedValues = multiple
            ? Array.isArray(field.value) ? field.value : []
            : field.value ? [field.value] : [];

          const selectedOptions = options.filter((option) =>
            selectedValues.includes(option.value)
          );

          const handleSelect = (value: string) => {
            if (multiple) {
              const newValue = selectedValues.includes(value)
                ? selectedValues.filter((v) => v !== value)
                : [...selectedValues, value];
              field.onChange(newValue);
            } else {
              field.onChange(value);
              setOpen(false);
            }
          };

          const removeSelected = (value: string, e: React.MouseEvent) => {
            e.stopPropagation();
            if (multiple) {
              const newValue = selectedValues.filter((v) => v !== value);
              field.onChange(newValue);
            } else {
              field.onChange(null);
            }
          };

          return (
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className={cn(
                    'w-full justify-between',
                    !selectedOptions.length && 'text-muted-foreground',
                    {
                      'border-destructive focus:ring-destructive': error,
                      'cursor-not-allowed opacity-50': disabled,
                    },
                    className
                  )}
                  disabled={disabled}
                >
                  <div className="flex flex-wrap gap-1 overflow-hidden">
                    {selectedOptions.length > 0 ? (
                      multiple ? (
                        <div className="flex flex-1 flex-wrap gap-1">
                          {selectedOptions.map((option) => (
                            <Badge
                              key={option.value}
                              variant="secondary"
                              className="flex items-center gap-1"
                            >
                              {option.label}
                              <button
                                type="button"
                                onClick={(e) => removeSelected(option.value, e)}
                                className="rounded-full hover:bg-accent hover:text-accent-foreground"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        selectedOptions[0].label
                      )
                    ) : (
                      <span>{placeholder}</span>
                    )}
                  </div>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <Command
                  shouldFilter={false}
                  className="w-full"
                >
                  <CommandInput
                    placeholder={searchPlaceholder}
                    value={searchQuery}
                    onValueChange={handleSearch}
                  />
                  <CommandEmpty>{notFoundText}</CommandEmpty>
                  <CommandGroup className="max-h-[300px] overflow-auto">
                    <ScrollArea className="h-full">
                      {filteredOptions.map((option) => {
                        const isSelected = selectedValues.includes(option.value);
                        const isDisabled =
                          option.disabled ||
                          (multiple &&
                            maxSelected &&
                            selectedValues.length >= maxSelected &&
                            !isSelected);

                        return (
                          <CommandItem
                            key={option.value}
                            value={option.value}
                            onSelect={() => !isDisabled && handleSelect(option.value)}
                            className={cn(
                              'flex items-center justify-between',
                              isDisabled && 'cursor-not-allowed opacity-50',
                              isSelected && 'bg-accent/50'
                            )}
                            disabled={isDisabled}
                          >
                            <span>{option.label}</span>
                            {isSelected && (
                              <Check className="ml-2 h-4 w-4 text-primary" />
                            )}
                          </CommandItem>
                        );
                      })}
                    </ScrollArea>
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
          );
        }}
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
