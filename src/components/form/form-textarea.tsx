import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import Textarea from '@/components/ui/Textarea';

export interface FormTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
  label?: string;
  labelClassName?: string;
  className?: string;
  containerClassName?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  showError?: boolean;
  maxLength?: number;
  showCharacterCount?: boolean;
  rows?: number;
  autoGrow?: boolean;
}

export function FormTextarea({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  description,
  required,
  disabled,
  showError = true,
  maxLength,
  showCharacterCount = false,
  rows = 3,
  autoGrow = false,
  ...props
}: FormTextareaProps) {
  const [textAreaHeight, setTextAreaHeight] = React.useState<string>('auto');
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const {
    control,
    formState: { errors },
    watch,
  } = useFormContext();

  const value = watch(name);
  const error = errors?.[name];
  const hasError = Boolean(error && showError);
  const characterCount = value?.length || 0;

  // Auto-grow functionality
  React.useEffect(() => {
    if (autoGrow && textareaRef.current) {
      // Reset height to get the correct scrollHeight
      textareaRef.current.style.height = 'auto';
      // Set the height to scrollHeight to fit content
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
      setTextAreaHeight(`${scrollHeight}px`);
    }
  }, [value, autoGrow]);

  return (
    <div className={cn('space-y-2', containerClassName)}>
      {label && (
        <div className="flex items-center justify-between">
          <Label
            htmlFor={name}
            className={cn(labelClassName, hasError && "text-destructive")}
          >
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </Label>
          {showCharacterCount && maxLength && (
            <span className="text-xs text-muted-foreground">
              {characterCount}/{maxLength}
            </span>
          )}
        </div>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Textarea
            {...field}
            id={name}
            ref={(el) => {
              field.ref(el);
              if (el) {
                (textareaRef as React.MutableRefObject<HTMLTextAreaElement>).current = el;
              }
            }}
            className={cn(
              'min-h-[80px] resize-y',
              hasError && 'border-destructive focus-visible:ring-destructive/30',
              autoGrow && 'resize-none',
              className
            )}
            disabled={disabled}
            rows={rows}
            maxLength={maxLength}
            style={autoGrow ? { height: textAreaHeight } : undefined}
            {...props}
          />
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
