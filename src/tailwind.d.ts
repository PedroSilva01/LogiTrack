import 'tailwindcss/tailwind.css';
import type { Config } from 'tailwindcss';

declare module 'tailwindcss' {
  interface PluginAPI {
    addVariant: (name: string, definition: string | string[] | (() => void)) => void;
    addUtilities: (utilities: Record<string, any>, options?: { variants?: string[]; respectPrefix?: boolean; respectImportant?: boolean; }) => void;
  }
}

declare module 'tailwindcss/plugin' {
  import { PluginCreator } from 'tailwindcss/types/config';
  
  const plugin: PluginCreator;
  export default plugin;
}

declare module 'tailwindcss/tailwind' {
  const config: Config;
  export default config;
}
