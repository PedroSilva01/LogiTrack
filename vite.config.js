import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';
import legacy from '@vitejs/plugin-legacy';
import compression from 'vite-plugin-compression2';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Custom plugin to detect and warn about dataContext imports
const dataContextPlugin = {
  name: 'data-context-import-detector',
  configResolved() {
    console.log('Vite config resolved - checking for dataContext imports...');
  },
  resolveId(source, importer) {
    if (source.includes('dataContext')) {
      console.warn(`⚠️  Found reference to dataContext in ${importer}`);
      return path.resolve(path.dirname(importer), source.replace('dataContext', 'DataContext'));
    }
    return null;
  }
};

const reactConfig = {
  jsxRuntime: 'automatic',
  jsxImportSource: '@emotion/react',
  babel: {
    plugins: ['@emotion/babel-plugin'],
  },
};

export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production';

  const plugins = [
    dataContextPlugin,
    react(reactConfig),
    legacy({
      targets: ['defaults', 'not IE 11'],
    }),
    isProduction && process.env.ANALYZE && visualizer({
      open: true,
      filename: 'dist/stats.html',
      gzipSize: true,
      brotliSize: true,
    }),
    // Add compression for production builds
    isProduction && compression({
      algorithm: 'gzip',
      ext: '.gz',
    }),
    isProduction && compression({
      algorithm: 'brotliCompress',
      ext: '.br',
    }),
    isProduction && ViteImageOptimizer({
      test: /\.(jpe?g|png|gif|webp|svg)$/i,
      jpg: { quality: 80 },
      jpeg: { quality: 80 },
      png: { quality: 80, compressionLevel: 9 },
      webp: { quality: 80, lossless: false, effort: 6 },
      avif: { quality: 70, lossless: false, effort: 6 },
      includePublic: true,
      logStats: true,
    }),

    isProduction && compression({
      algorithm: 'brotliCompress',
      threshold: 1024,
      ext: '.br',
      deleteOriginFile: false,
    }),
  ].filter(Boolean);

  return {
    plugins,
    define: {
      'process.env': {}
    },
    build: {
      sourcemap: true, // Enable sourcemaps for better debugging
      rollupOptions: {
        output: {
          manualChunks: {
            // Split vendor and app code
            vendor: ['react', 'react-dom', 'react-router-dom'],
            // Split large dependencies
            ui: ['@radix-ui/react-toast', 'class-variance-authority', 'lucide-react'],
          },
        },
      },
      // Optimize chunks
      chunkSizeWarningLimit: 1000, // Increase chunk size warning limit
      // Copy public assets including fonts
      assetsInlineLimit: 0, // Always externalize assets (like fonts)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@components': path.resolve(__dirname, './src/components'),
        '@containers': path.resolve(__dirname, './src/containers'),
        '@utils': path.resolve(__dirname, './src/utils'),
        '@hooks': path.resolve(__dirname, './src/hooks'),
        '@images': path.resolve(__dirname, './src/assets/images'),
        '@styles': path.resolve(__dirname, './src/styles'),
        '@types': path.resolve(__dirname, './src/types'),
        '@lib': path.resolve(__dirname, './src/lib'),
        '@features': path.resolve(__dirname, './src/features'),
        '@providers': path.resolve(__dirname, './src/providers'),
      },
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    },
    css: {
      postcss: './postcss.config.cjs',
      modules: { localsConvention: 'camelCaseOnly' },
      devSourcemap: process.env.NODE_ENV !== 'production',
    },
    optimizeDeps: {
      include: [
        'tailwindcss',
        'postcss',
        'autoprefixer',
        'postcss-import',
        'postcss-nesting',
        'react',
        'react-dom',
        'react-router-dom',
        'zod',
        '@radix-ui/react-dialog',
        '@radix-ui/react-dropdown-menu',
        '@radix-ui/react-tabs',
        'date-fns',
        'lodash',
        'recharts',
        'chart.js',
      ],
      esbuildOptions: {
        target: 'es2020',
      },
      force: true,
    },
    build: {
      cssCodeSplit: true,
      minify: 'terser',
      sourcemap: process.env.NODE_ENV !== 'production',
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-tabs'],
            utils: ['date-fns', 'lodash', 'zod'],
            charts: ['recharts', 'chart.js'],
          },
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash][extname]',
        },
      },
    },
  };
});
