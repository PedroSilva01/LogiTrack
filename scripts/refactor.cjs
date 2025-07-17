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
  'miragejs',
];

// Find all JS/JSX files
function findJsFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (IGNORE_DIRS.includes(file)) return;
    
    if (stat.isDirectory()) {
      findJsFiles(filePath, fileList);
    } else if (file.match(/\.(js|jsx)$/) && !file.match(/\.(spec|test|stories)\.(js|jsx)$/)) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Convert JSX to TSX
function convertToTsx(jsFiles) {
  console.log('\nConverting files to TypeScript...');
  
  jsFiles.forEach(file => {
    const tsxFile = file.replace(/\.jsx?$/, '.tsx');
    
    // Skip if already has a TSX version
    if (fs.existsSync(tsxFile)) {
      console.log(`Skipping ${file} - TSX version already exists`);
      return;
    }
    
    try {
      // Rename file to .tsx
      fs.renameSync(file, tsxFile);
      console.log(`Converted: ${file} -> ${tsxFile}`);
      
      // Add basic TypeScript types
      let content = fs.readFileSync(tsxFile, 'utf8');
      
      // Add React import if not present
      if (!content.includes("import React")) {
        content = "import React from 'react';\n" + content;
      }
      
      // Add TypeScript types for props
      if (content.match(/function\s+\w+\s*\(\s*props\s*\)/)) {
        content = content.replace(
          /function\s+(\w+)\s*\(\s*props\s*\)/,
          'interface $1Props {\n  // Add your prop types here\n}\n\nfunction $1(props: $1Props)'
        );
      } else if (content.match(/const\s+\w+\s*=\s*\(\s*\{\s*\}\s*:?\s*\w*\s*\}\)/)) {
        content = content.replace(
          /const\s+(\w+)\s*=\s*\(\s*\{\s*\}\s*:?\s*(\w*)\s*\}\)/,
          (match, componentName, propsType) => {
            const interfaceName = propsType || `${componentName}Props`;
            return `interface ${interfaceName} {
  // Add your prop types here
}

const ${componentName} = ({}: ${interfaceName})`;
          }
        );
      }
      
      fs.writeFileSync(tsxFile, content, 'utf8');
      
    } catch (error) {
      console.error(`Error converting ${file}:`, error.message);
    }
  });
}

// Find and remove duplicate files
function findAndRemoveDuplicates() {
  console.log('\nFinding duplicate files...');
  const allFiles = [];
  const duplicates = [];
  
  // Find all JS/JSX/TS/TSX files
  function scanDirectory(dir) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (IGNORE_DIRS.includes(file)) return;
      
      if (stat.isDirectory()) {
        scanDirectory(filePath);
      } else if (file.match(/\.(js|jsx|ts|tsx)$/)) {
        const baseName = file.replace(/\.(js|jsx|ts|tsx)$/, '');
        const existing = allFiles.find(f => 
          f.baseName === baseName && 
          f.dir !== dir && 
          !f.dir.includes('node_modules')
        );
        
        if (existing) {
          duplicates.push({
            file1: existing.path,
            file2: filePath,
            baseName
          });
        } else {
          allFiles.push({
            path: filePath,
            dir,
            baseName,
            ext: path.extname(file)
          });
        }
      }
    });
  }
  
  scanDirectory(SRC_DIR);
  
  // Process duplicates
  duplicates.forEach(({ file1, file2, baseName }) => {
    const isFile1Js = file1.endsWith('.js') || file1.endsWith('.jsx');
    const isFile2Js = file2.endsWith('.js') || file2.endsWith('.jsx');
    
    console.log(`\nDuplicate found: ${baseName}`);
    console.log(`  ${file1}`);
    console.log(`  ${file2}`);
    
    // Prefer TSX over JSX
    if (isFile1Js && !isFile2Js) {
      console.log(`  Removing ${file1} (keeping TypeScript version)`);
      fs.unlinkSync(file1);
    } else if (!isFile1Js && isFile2Js) {
      console.log(`  Removing ${file2} (keeping TypeScript version)`);
      fs.unlinkSync(file2);
    } else {
      // If both are same type, keep the one in components/ui or components/form
      const file1Dir = path.dirname(file1);
      const file2Dir = path.dirname(file2);
      
      if (file1Dir.includes('components/ui') || file1Dir.includes('components/form')) {
        console.log(`  Removing ${file2} (keeping UI component version)`);
        fs.unlinkSync(file2);
      } else if (file2Dir.includes('components/ui') || file2Dir.includes('components/form')) {
        console.log(`  Removing ${file1} (keeping UI component version)`);
        fs.unlinkSync(file1);
      } else {
        console.log(`  Manual review needed for these files`);
      }
    }
  });
}

// Main function
function main() {
  console.log('Starting codebase refactoring...');
  
  // Step 1: Find all JS/JSX files
  const jsFiles = findJsFiles(SRC_DIR);
  console.log(`\nFound ${jsFiles.length} JavaScript/JSX files`);
  
  // Step 2: Convert JSX to TSX
  convertToTsx(jsFiles);
  
  // Step 3: Find and remove duplicates
  findAndRemoveDuplicates();
  
  console.log('\nRefactoring complete!');
  console.log('Please review the changes and run `npm run type-check` to verify TypeScript types.');
}

// Run the script
main();
