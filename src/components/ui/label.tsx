import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const labelVariants = cva(
  'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
  {
    variants: {
      variant: {
        default: '',
        error: 'text-destructive',
        success: 'text-green-600 dark:text-green-400',
      },
      size: {
        default: 'text-sm',
        sm: 'text-xs',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants> & {
      required?: boolean;
      error?: string | boolean;
    }
>(({ className, variant, size, required, error, children, ...props }, ref) => {
  const variantClass = error ? 'error' : variant;
  
  return (
    <div className="flex items-center justify-between">
      <LabelPrimitive.Root
        ref={ref}
        className={cn(
          labelVariants({ variant: variantClass, size, className }),
          'flex items-center gap-1.5'
        )}
        {...props}
      >
        {children}
        {required && <span className="text-destructive">*</span>}
      </LabelPrimitive.Root>
      {typeof error === 'string' && (
        <span className="text-xs text-destructive">{error}</span>
      )}
    </div>
  );
});
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
