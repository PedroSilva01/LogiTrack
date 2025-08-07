const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const readFile = promisify(fs.readFile);
const writeFile = promisify(fs.writeFile);

async function updateImportsInFile(filePath) {
  try {
    const content = await readFile(filePath, 'utf8');
    const updatedContent = content.replace(
      /from ['"]@\/components\/ui\/use-toast['"]/g,
      'from "@/components/ui/use-toast-new"'
    );

    if (content !== updatedContent) {
      await writeFile(filePath, updatedContent, 'utf8');
      console.log(`Updated imports in ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error);
    return false;
  }
}

async function processDirectory(directory) {
  const files = await fs.promises.readdir(directory, { withFileTypes: true });
  let updatedCount = 0;

  for (const file of files) {
    const fullPath = path.join(directory, file.name);

    if (file.isDirectory()) {
      if (file.name !== 'node_modules' && file.name !== '.git') {
        updatedCount += await processDirectory(fullPath);
      }
    } else if (file.name.endsWith('.tsx') || file.name.endsWith('.ts') || file.name.endsWith('.js') || file.name.endsWith('.jsx')) {
      const wasUpdated = await updateImportsInFile(fullPath);
      if (wasUpdated) updatedCount++;
    }
  }

  return updatedCount;
}

async function main() {
  const rootDir = path.join(__dirname, '..', 'src');
  console.log('Starting to update toast imports...');
  const updatedCount = await processDirectory(rootDir);
  console.log(`\n✅ Updated ${updatedCount} files.`);
}

main().catch(console.error);
