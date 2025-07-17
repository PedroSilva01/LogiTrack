import * as React from 'react';
import { cn } from '@/lib/utils';
interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  sm?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  md?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  lg?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  xl?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  gap?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  gapX?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  gapY?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
}

const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  (
    {
      className,
      cols = 1,
      sm,
      md,
      lg,
      xl,
      gap = 4,
      gapX,
      gapY,
      children,
      ...props
    },
    ref
  ) => {
    const gridCols = {
      default: `grid-cols-${cols}`,
      sm: sm ? `sm:grid-cols-${sm}` : '',
      md: md ? `md:grid-cols-${md}` : '',
      lg: lg ? `lg:grid-cols-${lg}` : '',
      xl: xl ? `xl:grid-cols-${xl}` : '',
    };

    const gapClasses = {
      gap: `gap-${gap}`,
      gapX: gapX ? `gap-x-${gapX}` : '',
      gapY: gapY ? `gap-y-${gapY}` : '',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'grid',
          gridCols.default,
          gridCols.sm,
          gridCols.md,
          gridCols.lg,
          gridCols.xl,
          gapClasses.gap,
          gapClasses.gapX,
          gapClasses.gapY,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Grid.displayName = 'Grid';

interface GridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  span?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  sm?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  md?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  lg?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  xl?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  start?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 'auto' | 'full';
  startSm?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 'auto' | 'full';
  startMd?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 'auto' | 'full';
  startLg?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 'auto' | 'full';
  startXl?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 'auto' | 'full';
}

const GridItem = React.forwardRef<HTMLDivElement, GridItemProps>(
  (
    {
      className,
      span = 1,
      sm,
      md,
      lg,
      xl,
      start,
      startSm,
      startMd,
      startLg,
      startXl,
      children,
      ...props
    },
    ref
  ) => {
    const colSpan = {
      default: `col-span-${span}`,
      sm: sm ? `sm:col-span-${sm}` : '',
      md: md ? `md:col-span-${md}` : '',
      lg: lg ? `lg:col-span-${lg}` : '',
      xl: xl ? `xl:col-span-${xl}` : '',
    };

    const colStart = {
      default: start ? `col-start-${start}` : '',
      sm: startSm ? `sm:col-start-${startSm}` : '',
      md: startMd ? `md:col-start-${startMd}` : '',
      lg: startLg ? `lg:col-start-${startLg}` : '',
      xl: startXl ? `xl:col-start-${startXl}` : '',
    };

    return (
      <div
        ref={ref}
        className={cn(
          colSpan.default,
          colSpan.sm,
          colSpan.md,
          colSpan.lg,
          colSpan.xl,
          colStart.default,
          colStart.sm,
          colStart.md,
          colStart.lg,
          colStart.xl,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GridItem.displayName = 'GridItem';

export { Grid, GridItem };
