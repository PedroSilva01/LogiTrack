// No React import needed as we're not using JSX here
/**
 * Debug utility to check environment variables in the browser
 * Usage: Import this file in your main.jsx or any component
 */

export function logEnvironmentVariables() {
  // Only run in development
  if (import.meta.env.MODE !== 'development') return;

  console.group('Environment Variables Debug');

  try {
    // Log all Vite environment variables
    console.log('Vite Environment Variables:');

    // Get all env vars that start with VITE_
    const viteEnvVars = Object.entries(import.meta.env)
      .filter(([key]) => key.startsWith('VITE_'))
      .reduce<Record<string, string>>((obj, [key, value]) => {
        // Mask sensitive values
        obj[key] = (key.includes('KEY') || key.includes('SECRET') || key.includes('PASSWORD'))
          ? '***MASKED***'
          : String(value);
        return obj;
      }, {});

    console.table(viteEnvVars);

    // Log current environment
    console.log('Current Environment:', import.meta.env.MODE);

  } catch (error) {
    console.error('Error logging environment variables:', error);
  } finally {
    console.groupEnd();
  }
}

// Export as default for easier importing
export default logEnvironmentVariables;
