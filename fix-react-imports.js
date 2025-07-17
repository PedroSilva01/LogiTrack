import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Function to find all .tsx and .jsx files in the src directory
function findReactFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findReactFiles(filePath, fileList);
    } else if (file.endsWith('.tsx') || file.endsWith('.jsx')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Patterns to fix React imports
const patterns = [
  // Remove duplicate React imports and extra semicolons
  {
    pattern: /import\s+React,\s*\{\s*React\s*\}\s+from\s+['"]react['"];?\s*;?/g,
    replacement: 'import { type ReactNode } from \'react\';',
    description: 'Removing duplicate React import and adding ReactNode type',
  },
  // Fix React imports with destructuring
  {
    pattern: /import\s+React,\s*\{\s*([^}]+)\s*\}\s+from\s+['"]react['"]/g,
    replacement: 'import { $1 } from \'react\'',
    description: 'Fixing React imports with destructuring',
  },
  // Fix React imports with useState, useEffect, etc.
  {
    pattern: /import\s+React,\s*\{\s*useState\s*,\s*useEffect\s*,\s*useCallback\s*,\s*useMemo\s*,\s*useContext\s*\}\s+from\s+['"]react['"]/g,
    replacement: 'import { useState, useEffect, useCallback, useMemo, useContext } from \'react\'',
    description: 'Fixing React hooks imports',
  },
  // Remove extra semicolons after imports
  {
    pattern: /;\s*;/g,
    replacement: ';',
    description: 'Removing extra semicolons',
  },
  // Remove empty lines after imports
  {
    pattern: /import\s+.*\n\s*\n+/g,
    replacement: (match) => match.trim() + '\n',
    description: 'Removing empty lines after imports',
  },
];

// Get all React files in the src directory
const filesToUpdate = findReactFiles(path.join(__dirname, 'src'));

// Process each file
filesToUpdate.forEach(filePath => {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;
    let updated = false;

    // Apply each pattern
    patterns.forEach(({ pattern, replacement, description }) => {
      if (pattern.test(content)) {
        content = content.replace(pattern, replacement);
        console.log(`✅ [${path.basename(filePath)}] ${description}`);
        updated = true;
      }
    });

    // Save the file if it was updated
    if (updated) {
      fs.writeFileSync(filePath, content, 'utf8');
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
  }
});

console.log('\n🎉 Fixed React imports in', filesToUpdate.length, 'files');
