import { type ReactNode } from 'react';
import * as React from 'react';
import { cva } from 'class-variance-authority';
import { X, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
const multiSelectVariants = cva(
  'm-1 transition ease-in-out delay-150 hover:-translate-y-1 hover:scale-110 duration-300',
  {
    variants: {
      variant: {
        default: 'border-foreground/10 text-foreground bg-card hover:bg-card/80',
        secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive: 'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
        inverted: 'inverted',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const MultiSelect = React.forwardRef(
  ({ className, variant, options, selected, onChange, placeholder, id, ...props }, ref) => {
    const [open, setOpen] = React.useState(false);
    const [searchTerm, setSearchTerm] = React.useState('');

    const handleUnselect = (item) => {
      onChange(selected.filter((i) => i !== item));
    };
    
    const filteredOptions = options.filter(option => 
      option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <Popover open={open} onOpenChange={setOpen} {...props}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            ref={ref}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-auto min-h-10"
            onClick={() => setOpen(!open)}
          >
            <div className="flex gap-1 flex-wrap">
              {selected.length > 0 ? (
                selected.map((item) => (
                  <Badge
                    key={item}
                    className={cn(multiSelectVariants({ variant }))}
                    style={{ animation: 'fadeIn 0.5s' }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleUnselect(item);
                    }}
                  >
                    {options.find(opt => opt.value === item)?.label || item}
                    <X className="ml-2 h-4 w-4 cursor-pointer" />
                  </Badge>
                ))
              ) : (
                <span>{placeholder}</span>
              )}
            </div>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
           <div className="p-2">
            <Input
              placeholder="Pesquisar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="max-h-64 overflow-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected = selected.includes(option.value);
                return (
                  <div
                    key={option.value}
                    className="flex items-center space-x-2 p-2 cursor-pointer hover:bg-accent"
                    onClick={() => {
                      const newSelected = isSelected
                        ? selected.filter((item) => item !== option.value)
                        : [...selected, option.value];
                      onChange(newSelected);
                    }}
                  >
                    <Checkbox
                      id={`checkbox-${option.value}`}
                      checked={isSelected}
                      readOnly
                    />
                    <label
                      htmlFor={`checkbox-${option.value}`}
                      className="text-sm font-medium leading-none w-full cursor-pointer"
                    >
                      {option.label}
                    </label>
                  </div>
                );
              })
            ) : (
              <p className="p-2 text-center text-sm text-muted-foreground">Nenhum item encontrado.</p>
            )}
          </div>
        </PopoverContent>
      </Popover>
    );
  }
);

MultiSelect.displayName = 'MultiSelect';

export { MultiSelect };
