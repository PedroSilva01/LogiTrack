import * as React from 'react';
import { cn } from '@/lib/utils';
interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: React.ElementType;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  children: React.ReactNode;
  className?: string;
}

const maxWidths = {
  sm: 'max-w-3xl',
  md: 'max-w-4xl',
  lg: 'max-w-5xl',
  xl: 'max-w-6xl',
  '2xl': 'max-w-7xl',
  full: 'max-w-full',
} as const;

export function Container({
  as: Component = 'div',
  size = 'xl',
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        'w-full mx-auto px-4 sm:px-6 lg:px-8',
        maxWidths[size],
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

interface SectionContainerProps extends ContainerProps {
  withPaddingY?: boolean;
  withPaddingX?: boolean;
}

export function SectionContainer({
  className,
  withPaddingY = true,
  withPaddingX = true,
  ...props
}: SectionContainerProps) {
  return (
    <Container
      className={cn(
        withPaddingY && 'py-12 md:py-16 lg:py-20',
        withPaddingX ? 'px-4 sm:px-6 lg:px-8' : 'px-0',
        className
      )}
      {...props}
    />
  );
}
