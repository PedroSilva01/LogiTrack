import * as React from 'react';
import { cn } from '@/lib/utils';
type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: HeadingLevel;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
  weight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  gradient?: boolean;
  gradientDirection?: 'ltr' | 'rtl' | 'ttb' | 'btt';
  className?: string;
  children: React.ReactNode;
}

const sizeClasses = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl md:text-4xl',
  '4xl': 'text-4xl md:text-5xl',
  '5xl': 'text-5xl md:text-6xl',
  '6xl': 'text-6xl md:text-7xl',
} as const;

const weightClasses = {
  light: 'font-light',
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
} as const;

const gradientDirections = {
  ltr: 'bg-gradient-to-r',
  rtl: 'bg-gradient-to-l',
  ttb: 'bg-gradient-to-b',
  btt: 'bg-gradient-to-t',
} as const;

export function Heading({
  as: Tag = 'h2',
  size = '2xl',
  weight = 'bold',
  gradient = false,
  gradientDirection = 'ltr',
  className,
  children,
  ...props
}: HeadingProps) {
  const headingClasses = cn(
    'leading-tight tracking-tight',
    sizeClasses[size],
    weightClasses[weight],
    {
      [gradientDirections[gradientDirection]]: gradient,
      'text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-600':
        gradient,
    },
    className
  );

  return (
    <Tag className={headingClasses} {...props}>
      {children}
    </Tag>
  );
}

export function Text({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-base text-muted-foreground leading-relaxed', className)}
      {...props}
    >
      {children}
    </p>
  );
}

interface SectionHeadingProps extends Omit<HeadingProps, 'as'> {
  title: string;
  description?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}

export function SectionHeading({
  title,
  description,
  align = 'center',
  className,
  titleClassName,
  descriptionClassName,
  ...props
}: SectionHeadingProps) {
  return (
    <div
      className={cn('max-w-3xl mx-auto', {
        'text-center': align === 'center',
        'text-left': align === 'left',
        'text-right': align === 'right',
        'mx-0': align !== 'center',
        className,
      })}
    >
      <Heading
        {...props}
        className={cn('mb-4', titleClassName)}
        as={(props as any).as || 'h2'}
      >
        {title}
      </Heading>
      {description && (
        <Text
          className={cn('mt-2', descriptionClassName, {
            'mx-auto': align === 'center',
            'ml-0': align === 'left',
            'mr-0': align === 'right',
          })}
        >
          {description}
        </Text>
      )}
    </div>
  );
}
