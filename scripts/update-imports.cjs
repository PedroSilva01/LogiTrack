const fs = require('fs');
const path = require('path');

// Configuration
const SRC_DIR = path.join(__dirname, '../src');
const IGNORE_DIRS = [
  'node_modules',
  '.next',
  '.git',
  'build',
  'dist',
  'coverage',
  '__tests__',
  '__mocks__',
];

// Component import mapping
const IMPORT_MAPPING = {
  // UI Components
  'Button': '@/components/ui/button',
  'Input': '@/components/ui/input',
  'Textarea': '@/components/ui/textarea',
  'Select': '@/components/ui/select',
  'Checkbox': '@/components/ui/checkbox',
  'RadioGroup': '@/components/ui/radio-group',
  'Switch': '@/components/ui/switch',
  'Label': '@/components/ui/label',
  'Card': '@/components/ui/card',
  'Dialog': '@/components/ui/dialog',
  'Alert': '@/components/ui/alert',
  'Toast': '@/components/ui/toast',
  'Tooltip': '@/components/ui/tooltip',
  'DropdownMenu': '@/components/ui/dropdown-menu',
  'Avatar': '@/components/ui/avatar',
  'Badge': '@/components/ui/badge',
  'Table': '@/components/ui/table',
  'Tabs': '@/components/ui/tabs',
  'Progress': '@/components/ui/progress',
  'Skeleton': '@/components/ui/skeleton',
  'Separator': '@/components/ui/separator',
  'Sheet': '@/components/ui/sheet',
  'Popover': '@/components/ui/popover',
  'Command': '@/components/ui/command',
  'ContextMenu': '@/components/ui/context-menu',
  'HoverCard': '@/components/ui/hover-card',
  'Menubar': '@/components/ui/menubar',
  'NavigationMenu': '@/components/ui/navigation-menu',
  'ScrollArea': '@/components/ui/scroll-area',
  'Slider': '@/components/ui/slider',
  'Toggle': '@/components/ui/toggle',
  'ToggleGroup': '@/components/ui/toggle-group',
  'useToast': '@/components/ui/use-toast',
  
  // Form Components
  'Form': '@/components/ui/form',
  'FormField': '@/components/ui/form',
  'FormItem': '@/components/ui/form',
  'FormLabel': '@/components/ui/form',
  'FormControl': '@/components/ui/form',
  'FormDescription': '@/components/ui/form',
  'FormMessage': '@/components/ui/form',
  'useFormField': '@/components/ui/form',
  
  // Layout Components
  'MainLayout': '@/components/layout/main-layout',
  'Header': '@/components/layout/header',
  'Footer': '@/components/layout/footer',
  'Sidebar': '@/components/layout/sidebar',
  'UserNav': '@/components/layout/user-nav',
  'SiteHeader': '@/components/layout/site-header',
  'SiteFooter': '@/components/layout/site-footer',
  'PageHeader': '@/components/layout/page-header',
  'Container': '@/components/layout/container',
  'Grid': '@/components/layout/grid',
};

// Update imports in a file
function updateImportsInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let updated = false;
  
  // Update relative imports to use @/ alias
  content = content.replace(
    /from\s+['"](?:\.{1,2}\/)+components\/([^'"]+)['"]/g,
    (match, importPath) => {
      updated = true;
      return `from '@/components/${importPath.replace(/\\/g, '/')}'`;
    }
  );
  
  // Update specific component imports
  Object.entries(IMPORT_MAPPING).forEach(([component, importPath]) => {
    const regex = new RegExp(`from\s+['"]\.*\/([^'"]*\/)?${component}['"]`, 'g');
    if (regex.test(content)) {
      content = content.replace(
        regex,
        `from '${importPath}'`
      );
      updated = true;
    }
  });
  
  // Update React imports to use type imports where appropriate
  if (content.includes('import React')) {
    const reactImports = [];
    const typeImports = [];
    
    // Extract React imports
    content = content.replace(
      /import\s+(?:type\s+)?(\{[^}]*\}|\w+)(?:\s*,\s*\{([^}]*)\})?\s+from\s+['"]react['"]/g,
      (match, defaultImport, namedImports) => {
        if (defaultImport) {
          reactImports.push(defaultImport);
        }
        if (namedImports) {
          reactImports.push(...namedImports.split(',').map(s => s.trim()).filter(Boolean));
        }
        return '';
      }
    );
    
    // Categorize imports
    const typeOnlyImports = [
      'FC', 'FunctionComponent', 'ComponentType', 'ReactNode', 'ReactElement',
      'ReactChild', 'ReactChildren', 'ReactText', 'ReactFragment', 'ReactPortal',
      'RefObject', 'MutableRefObject', 'Ref', 'ForwardedRef', 'LegacyRef',
      'CSSProperties', 'HTMLAttributes', 'HTMLProps', 'ChangeEvent', 'FormEvent',
      'KeyboardEvent', 'MouseEvent', 'SyntheticEvent', 'Dispatch', 'SetStateAction'
    ];
    
    const standardImports = [];
    
    reactImports.forEach(imp => {
      if (typeOnlyImports.includes(imp)) {
        typeImports.push(imp);
      } else {
        standardImports.push(imp);
      }
    });
    
    // Reconstruct imports
    let newImports = [];
    
    if (standardImports.length > 0) {
      newImports.push(`import React, { ${standardImports.join(', ')} } from 'react';`);
    }
    
    if (typeImports.length > 0) {
      newImports.push(`import type { ${typeImports.join(', ')} } from 'react';`);
    }
    
    if (newImports.length > 0) {
      content = newImports.join('\n') + '\n' + content;
      updated = true;
    }
  }
  
  // Save if updated
  if (updated) {
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  }
  
  return false;
}

// Find all files that need import updates
function findFilesToUpdate() {
  const files = [];
  
  function scanDirectory(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (IGNORE_DIRS.includes(entry.name)) continue;
      
      if (entry.isDirectory()) {
        scanDirectory(fullPath);
      } else if (entry.name.match(/\.(js|jsx|ts|tsx)$/)) {
        files.push(fullPath);
      }
    }
  }
  
  scanDirectory(SRC_DIR);
  return files;
}

// Main function
function main() {
  console.log('Starting import updates...');
  
  const files = findFilesToUpdate();
  let updatedCount = 0;
  
  console.log(`\nFound ${files.length} files to process`);
  
  files.forEach((file, index) => {
    process.stdout.write(`\rProcessing ${index + 1}/${files.length}: ${path.relative(SRC_DIR, file)}`);
    
    try {
      if (updateImportsInFile(file)) {
        updatedCount++;
      }
    } catch (error) {
      console.error(`\nError processing ${file}:`, error.message);
    }
  });
  
  console.log(`\n\nUpdated imports in ${updatedCount} files`);
  console.log('Import updates complete!');
}

main();
