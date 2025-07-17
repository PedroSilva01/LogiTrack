import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, 'src');

async function processFile(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf8');
    
    // Verifica se o arquivo contém a importação antiga
    if (content.includes('from \'@/contexts/SupabaseAuthContext\'') || 
        content.includes('from "@/contexts/SupabaseAuthContext"')) {
      
      // Substitui as importações antigas
      let newContent = content
        .replace(/from ['"]@\/contexts\/SupabaseAuthContext['"]/g, 'from \'@/contexts/useAuth\'');
      
      // Salva o arquivo apenas se houve alterações
      if (newContent !== content) {
        await fs.writeFile(filePath, newContent, 'utf8');
        console.log(`✅ Updated: ${path.relative(process.cwd(), filePath)}`);
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

async function walkDir(dir) {
  let results = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      results = results.concat(await walkDir(fullPath));
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) {
      results.push(fullPath);
    }
  }
  
  return results;
}

async function main() {
  console.log('🔍 Searching and updating useAuth imports...');
  const files = await walkDir(projectRoot);
  let updatedCount = 0;

  for (const file of files) {
    if (await processFile(file)) {
      updatedCount++;
    }
  }

  console.log(`\n✨ Done! ${updatedCount} files were updated.`);
}

main().catch(console.error);
