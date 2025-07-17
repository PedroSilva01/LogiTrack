import * as React from 'react';
import { cn } from '@/lib/utils';
interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  containerClassName?: string;
  title?: string;
  description?: string;
  titleClassName?: string;
  descriptionClassName?: string;
  children: React.ReactNode;
  innerClassName?: string;
  withBackground?: boolean;
  id?: string;
}

export function Section({
  as: Component = 'section',
  className,
  containerClassName,
  title,
  description,
  titleClassName,
  descriptionClassName,
  children,
  innerClassName,
  withBackground = false,
  id,
  ...props
}: SectionProps) {
  return (
    <Component
      className={cn(
        'py-16 md:py-24 lg:py-32 relative overflow-hidden',
        withBackground && 'bg-muted/30',
        className
      )}
      id={id}
      {...props}
    >
      {withBackground && (
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,black)]" />
        </div>
      )}
      
      <div className={cn('container px-4 mx-auto', containerClassName)}>
        {(title || description) && (
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
            {title && (
              <h2
                className={cn(
                  'text-3xl md:text-4xl font-bold tracking-tight mb-4',
                  titleClassName
                )}
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                className={cn(
                  'text-lg text-muted-foreground',
                  descriptionClassName
                )}
              >
                {description}
              </p>
            )}
          </div>
        )}
        
        <div className={cn('relative', innerClassName)}>{children}</div>
      </div>
    </Component>
  );
}

interface SectionContentProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: React.ElementType;
  children: React.ReactNode;
}

export function SectionContent({
  as: Component = 'div',
  className,
  children,
  ...props
}: SectionContentProps) {
  return (
    <Component
      className={cn('max-w-6xl mx-auto', className)}
      {...props}
    >
      {children}
    </Component>
  );
}
