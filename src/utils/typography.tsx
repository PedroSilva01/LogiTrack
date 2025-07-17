import type { ReactNode, ComponentType, HTMLAttributes } from 'react';
/**
 * Typography Utilities
 * 
 * Provides utility functions for applying typography styles
 * that match our design system.
 */

type TypographyVariant = 
  | 'displayLarge'
  | 'headlineMedium'
  | 'titleLarge'
  | 'bodyLarge'
  | 'bodyMedium'
  | 'labelLarge'
  | 'labelSmall';

// Map variants to their corresponding CSS classes
const variantClasses: Record<TypographyVariant, string> = {
  displayLarge: 'display-large',
  headlineMedium: 'headline-medium',
  titleLarge: 'title-large',
  bodyLarge: 'body-large',
  bodyMedium: 'body-medium',
  labelLarge: 'label-large',
  labelSmall: 'label-small',
} as const;

interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  children: ReactNode;
  as?: keyof JSX.IntrinsicElements | ComponentType<any>;
  className?: string;
}

/**
 * Typography Component
 * 
 * A flexible typography component that applies consistent styles based on the variant prop.
 * 
 * @example
 * <Typography variant="headlineMedium">Section Title</Typography>
 * <Typography variant="bodyLarge" className="text-primary">Body text</Typography>
 */
export function Typography({
  variant = 'bodyLarge',
  className = '',
  children,
  as: Component = 'p',
  ...props
}: TypographyProps) {
  const baseClass = variantClasses[variant as TypographyVariant] || 'body-large';
  const combinedClassName = `${baseClass} ${className}`.trim();

  return (
    <Component className={combinedClassName} {...props}>
      {children}
    </Component>
  );
}

/**
 * getTypographyClass
 * 
 * Utility function to get the appropriate typography class name.
 * Useful when you need to apply typography styles to elements that can't use the Typography component.
 * 
 * @example
 * <h1 className={getTypographyClass('displayLarge')}>Page Title</h1>
 */
export function getTypographyClass(variant: TypographyVariant = 'bodyLarge'): string {
  return variantClasses[variant] || 'body-large';
}

/**
 * useTypography
 * 
 * A custom hook that returns typography-related utilities.
 */
export function useTypography() {
  const getLineHeight = (variant: TypographyVariant): number => {
    const lineHeights: Record<TypographyVariant, number> = {
      displayLarge: 1.12,
      headlineMedium: 1.25,
      titleLarge: 1.33,
      bodyLarge: 1.5,
      bodyMedium: 1.5,
      labelLarge: 1.43,
      labelSmall: 1.5,
    };
    return lineHeights[variant as TypographyVariant] || 1.5;
  };

  return {
    getLineHeight,
  };
}
