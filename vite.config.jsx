import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to create aliases
const createAlias = (alias, target) => ({
  find: new RegExp(`^${alias}/(.*)`),
  replacement: path.resolve(__dirname, `${target}/$1`)
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      createAlias('@', 'src'),
      createAlias('@components', 'src/components'),
      createAlias('@pages', 'src/pages'),
      createAlias('@contexts', 'src/contexts'),
      createAlias('@utils', 'src/utils'),
      createAlias('@lib', 'src/lib'),
      createAlias('@styles', 'src/styles'),
      // Fallback for case-sensitive file systems
      {
        find: /^@\/(.*)/i,
        replacement: path.resolve(__dirname, 'src/$1')
      }
    ],
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.css']
  },
  server: {
    port: 5173,
    open: true,
    strictPort: true,
    fs: {
      // Allow serving files from one level up from the package root
      allow: ['..']
    }
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'sonner', 'react-router-dom'],
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
      // This helps with some path resolution issues
      preserveSymlinks: true,
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true, // Enable source maps for better debugging
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-slot'],
          utils: ['date-fns', 'zod', '@hookform/resolvers']
        },
        // Ensure consistent file naming
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      },
      // Handle circular dependencies
      onwarn(warning, warn) {
        if (warning.code === 'CIRCULAR_DEPENDENCY') {
          // Skip circular dependency warnings for now
          return;
        }
        warn(warning);
      }
    }
  },
  // Add a custom error overlay
  customLogger: {
    error: (msg, options) => {
      console.error(`[vite] ${msg}`, options?.error || '');
    },
    warn: (msg) => {
      console.warn(`[vite] ${msg}`);
    },
    info: (msg) => {
      console.log(`[vite] ${msg}`);
    }
  }
});
