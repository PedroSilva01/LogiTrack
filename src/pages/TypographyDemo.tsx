import { type ReactNode } from 'react';
import { Typography } from '@/utils/typography.jsx';
const variants = [
  'displayLarge',
  'headlineMedium',
  'titleLarge',
  'bodyLarge',
  'bodyMedium',
  'labelLarge',
  'labelSmall'
];

const variantTitles = {
  displayLarge: 'Display Large',
  headlineMedium: 'Headline Medium',
  titleLarge: 'Title Large',
  bodyLarge: 'Body Large',
  bodyMedium: 'Body Medium',
  labelLarge: 'Label Large',
  labelSmall: 'Label Small'
};

function TypographyDemoPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        <Typography variant="displayLarge" className="mb-8">
          Typography System
        </Typography>
        
        <div className="space-y-12">
          {variants.map((variant) => (
            <div key={variant} className="border-b border-gray-200 dark:border-gray-700 pb-8 last:border-0">
              <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <code className="text-sm font-mono text-gray-600 dark:text-gray-400">
                  {`<Typography variant="${variant}">${variantTitles[variant]}</Typography>`}
                </code>
              </div>
              
              <div className="mb-4">
                <Typography variant={variant}>
                  {variantTitles[variant]} - The quick brown fox jumps over the lazy dog
                </Typography>
              </div>
              
              <div className="text-sm text-gray-500 dark:text-gray-400">
                <p>Font Family: {variant.startsWith('display') ? 'Roboto Flex' : 'Roboto'}</p>
                <p>Font Weight: {variant.startsWith('label') ? '500' : '400'}</p>
                <p>Responsive: Yes</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-12 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <Typography variant="headlineMedium" className="mb-4">Usage Example</Typography>
          <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded overflow-x-auto text-sm">
{`import { Typography } from '@/utils/typography';
function Example() {
  return (
    <div>
      <Typography variant="displayLarge">Page Title</Typography>
      <Typography variant="headlineMedium" className="mt-4">Section Title</Typography>
      <Typography variant="bodyLarge" className="mt-2">
        This is a paragraph of body text that provides more details about the section.
      </Typography>
      <Typography variant="labelMedium" className="mt-4 block">
        Category Label
      </Typography>
    </div>
  );
}`}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default TypographyDemoPage;
