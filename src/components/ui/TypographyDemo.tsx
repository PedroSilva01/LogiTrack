import { type ReactNode } from 'react';
import { Typography } from '@/utils/typography.jsx';
/**
 * TypographyDemo Component
 * 
 * A demo component that showcases all the available typography variants
 * in both light and dark themes.
 */

export function TypographyDemo() {
  return (
    <div className="space-y-8 p-6 max-w-4xl mx-auto">
      <section>
        <Typography variant="displayLarge" className="mb-6">
          Typography System
        </Typography>
        <Typography variant="bodyLarge" className="text-foreground/80 mb-8">
          A consistent typography system following Material 3 guidelines with responsive scaling and
          proper contrast ratios for accessibility.
        </Typography>
      </section>

      <section className="space-y-6">
        <div className="p-6 bg-card rounded-lg border">
          <Typography variant="headlineMedium" className="mb-6">
            Display & Headlines
          </Typography>
          
          <div className="space-y-8">
            <div>
              <Typography variant="displayLarge" className="text-primary">
                Display Large
              </Typography>
              <code className="text-sm text-muted-foreground">
                {`<Typography variant="displayLarge">`}
              </code>
            </div>

            <div>
              <Typography variant="headlineMedium" className="text-primary">
                Headline Medium
              </Typography>
              <code className="text-sm text-muted-foreground">
                {`<Typography variant="headlineMedium">`}
              </code>
            </div>
          </div>
        </div>

        <div className="p-6 bg-card rounded-lg border">
          <Typography variant="headlineMedium" className="mb-6">
            Titles & Body Text
          </Typography>
          
          <div className="space-y-6">
            <div>
              <Typography variant="titleLarge" className="text-foreground">
                Title Large
              </Typography>
              <code className="text-sm text-muted-foreground">
                {`<Typography variant="titleLarge">`}
              </code>
            </div>

            <div>
              <Typography variant="bodyLarge" className="text-foreground">
                Body Large - The quick brown fox jumps over the lazy dog. 1234567890
              </Typography>
              <code className="text-sm text-muted-foreground">
                {`<Typography variant="bodyLarge">`}
              </code>
            </div>

            <div>
              <Typography variant="bodyMedium" className="text-foreground/80">
                Body Medium - The quick brown fox jumps over the lazy dog. 1234567890
              </Typography>
              <code className="text-sm text-muted-foreground">
                {`<Typography variant="bodyMedium">`}
              </code>
            </div>
          </div>
        </div>

        <div className="p-6 bg-card rounded-lg border">
          <Typography variant="headlineMedium" className="mb-6">
            Labels & UI Text
          </Typography>
          
          <div className="space-y-6">
            <div>
              <Typography variant="labelLarge" className="text-foreground">
                Label Large (Button Text, Navigation)
              </Typography>
              <code className="text-sm text-muted-foreground">
                {`<Typography variant="labelLarge">`}
              </code>
            </div>

            <div>
              <Typography variant="labelSmall" className="text-foreground/70">
                LABEL SMALL (TAGS, HINTS)
              </Typography>
              <code className="text-sm text-muted-foreground">
                {`<Typography variant="labelSmall">`}
              </code>
            </div>
          </div>
        </div>
      </section>

      <section className="p-6 bg-card rounded-lg border">
        <Typography variant="headlineMedium" className="mb-6">
          Responsive Behavior
        </Typography>
        
        <div className="space-y-4">
          <Typography variant="bodyLarge" className="text-foreground">
            This typography system is fully responsive. Try resizing your browser to see how the
            text scales across different viewport sizes.
          </Typography>
          
          <div className="p-4 bg-muted/50 rounded">
            <Typography variant="labelLarge" className="font-mono">
              {`/* Mobile (≤ 600px): Reduced sizes for better readability */`}
            </Typography>
            <Typography variant="labelLarge" className="font-mono mt-2">
              {`/* Tablet (601–960px): Mid-sized tokens */`}
            </Typography>
            <Typography variant="labelLarge" className="font-mono mt-2">
              {`/* Desktop (≥ 961px): Full typography scale */`}
            </Typography>
          </div>
        </div>
      </section>

      <section className="p-6 bg-card rounded-lg border">
        <Typography variant="headlineMedium" className="mb-6">
          Accessibility
        </Typography>
        
        <div className="space-y-4">
          <Typography variant="bodyLarge" className="text-foreground">
            This typography system is designed with accessibility in mind:
          </Typography>
          
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <Typography variant="bodyMedium">
                <strong>Contrast:</strong> All text meets WCAG 2.2 contrast requirements
              </Typography>
            </li>
            <li>
              <Typography variant="bodyMedium">
                <strong>Scalability:</strong> Text remains readable when zoomed to 200%
              </Typography>
            </li>
            <li>
              <Typography variant="bodyMedium">
                <strong>Focus States:</strong> Clear focus indicators for keyboard navigation
              </Typography>
            </li>
            <li>
              <Typography variant="bodyMedium">
                <strong>Reduced Motion:</strong> Respects user's motion preferences
              </Typography>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
