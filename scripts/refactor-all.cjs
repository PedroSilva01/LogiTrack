// Run all refactoring scripts in sequence
const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 Starting full codebase refactoring...\n');

// Helper function to run a script and log output
function runScript(scriptName, description) {
  console.log(`🔧 ${description}...`);
  try {
    const scriptPath = path.join(__dirname, scriptName);
    execSync(`node ${scriptPath}`, { stdio: 'inherit' });
    console.log('✅ Completed successfully\n');
    return true;
  } catch (error) {
    console.error(`❌ Error running ${scriptName}:`, error.message);
    return false;
  }
}

// Run all refactoring steps
function main() {
  // 1. Convert JSX to TSX
  if (!runScript('refactor.cjs', 'Converting JSX to TSX')) {
    console.error('❌ Failed to convert JSX to TSX');
    process.exit(1);
  }
  
  // 2. Organize components
  if (!runScript('organize-components.cjs', 'Organizing components')) {
    console.error('❌ Failed to organize components');
    process.exit(1);
  }
  
  // 3. Update imports
  if (!runScript('update-imports.cjs', 'Updating imports')) {
    console.error('❌ Failed to update imports');
    process.exit(1);
  }
  
  // 4. Run TypeScript type checking
  console.log('🔍 Running TypeScript type checking...');
  try {
    execSync('npx tsc --noEmit', { stdio: 'inherit' });
    console.log('✅ Type checking completed successfully\n');
  } catch {
    console.error('❌ TypeScript type checking failed');
    console.log('\n⚠️  Please fix the TypeScript errors before committing your changes.\n');
    process.exit(1);
  }
  
  console.log('✨ Refactoring complete! ✨');
  console.log('✅ All JavaScript files have been converted to TypeScript');
  console.log('✅ Components have been organized into appropriate directories');
  console.log('✅ Imports have been updated to use the new structure');
  console.log('✅ TypeScript type checking has passed\n');
  console.log('Next steps:');
  console.log('1. Review the changes with `git diff`');
  console.log('2. Test the application thoroughly');
  console.log('3. Commit your changes\n');
}

main();
