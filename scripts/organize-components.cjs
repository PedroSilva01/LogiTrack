const fs = require('fs');
const path = require('path');

// Configuration
const COMPONENTS_DIR = path.join(__dirname, '../src/components');
const UI_DIR = path.join(COMPONENTS_DIR, 'ui');
const FORM_DIR = path.join(COMPONENTS_DIR, 'form');
const LAYOUT_DIR = path.join(COMPONENTS_DIR, 'layout');

// Ensure directories exist
[UI_DIR, FORM_DIR, LAYOUT_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Component organization rules
const COMPONENT_RULES = [
  {
    pattern: /(Button|Input|Select|Checkbox|Radio|Switch|Slider|Textarea|Label|Form)/i,
    target: UI_DIR
  },
  {
    pattern: /(Form|Input|Select|Checkbox|Radio|Field|DatePicker|FileInput)/i,
    target: FORM_DIR
  },
  {
    pattern: /(Layout|Header|Footer|Sidebar|Nav|Menu|Tabs|Container|Grid|Card|Modal|Dialog|Sheet|Drawer|Popover|Tooltip|Alert|Toast|Breadcrumb|Pagination)/i,
    target: LAYOUT_DIR
  }
];

// Find all component files
function findComponentFiles() {
  const files = [];
  
  function scanDirectory(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory()) {
        scanDirectory(fullPath);
      } else if (entry.name.match(/\.(jsx|tsx)$/)) {
        // Skip index files and files already in the right location
        if (entry.name === 'index.ts' || 
            entry.name === 'index.js' || 
            entry.name === 'index.tsx' ||
            entry.name === 'index.jsx' ||
            dir === UI_DIR || 
            dir === FORM_DIR || 
            dir === LAYOUT_DIR) {
          continue;
        }
        
        files.push({
          name: entry.name,
          path: fullPath,
          dir: dir
        });
      }
    }
  }
  
  scanDirectory(COMPONENTS_DIR);
  return files;
}

// Organize components into appropriate directories
function organizeComponents() {
  const files = findComponentFiles();
  let movedCount = 0;
  
  console.log('\nOrganizing components...');
  
  files.forEach(file => {
    const fileName = path.basename(file.path, path.extname(file.path));
    let targetDir = null;
    
    // Find matching rule
    for (const rule of COMPONENT_RULES) {
      if (rule.pattern.test(fileName)) {
        targetDir = rule.target;
        break;
      }
    }
    
    // Default to UI directory if no specific rule matches
    targetDir = targetDir || UI_DIR;
    
    const targetPath = path.join(targetDir, file.name);
    
    // Skip if already in the right place
    if (path.dirname(file.path) === targetDir) {
      return;
    }
    
    try {
      // Create directory if it doesn't exist
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      
      // Move the file
      fs.renameSync(file.path, targetPath);
      console.log(`Moved: ${file.path} -> ${targetPath}`);
      movedCount++;
      
    } catch (error) {
      console.error(`Error moving ${file.path}:`, error.message);
    }
  });
  
  console.log(`\nMoved ${movedCount} components to their appropriate directories.`);
}

// Create index files for better imports
function createIndexFiles() {
  console.log('\nCreating index files...');
  
  [UI_DIR, FORM_DIR, LAYOUT_DIR].forEach(dir => {
    const indexPath = path.join(dir, 'index.ts');
    const files = fs.readdirSync(dir)
      .filter(file => file.match(/\.(jsx|tsx)$/) && file !== 'index.ts' && file !== 'index.js')
      .map(file => {
        const name = path.basename(file, path.extname(file));
        return { name, file };
      });
    
    if (files.length === 0) return;
    
    const imports = files.map(({ name, file }) => {
      return `export { default as ${name} } from './${file.replace(/\.(jsx|tsx)$/, '')}'`;
    }).join(';\n');
    
    fs.writeFileSync(indexPath, `${imports}\n`, 'utf8');
    console.log(`Created index file: ${indexPath}`);
  });
}

// Run the script
function main() {
  console.log('Starting component organization...');
  
  // Organize components
  organizeComponents();
  
  // Create index files
  createIndexFiles();
  
  console.log('\nComponent organization complete!');
  console.log('Please review the changes and update any broken imports.');
}

main();
