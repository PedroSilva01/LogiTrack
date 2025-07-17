import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const projectRoot = path.join(__dirname, 'src');

function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Verifica se o arquivo contém a importação antiga
    if (content.includes('from \'@/contexts/SupabaseAuthContext\'') || 
        content.includes('from "@/contexts/SupabaseAuthContext"') ||
        content.includes('from \'../contexts/SupabaseAuthContext\'') ||
        content.includes('from "../contexts/SupabaseAuthContext"')) {
      
      // Substitui as importações antigas
      let newContent = content
        .replace(/from ['"]@?(\.\.\/)*contexts\/SupabaseAuthContext['"]/g, 'from \'@/contexts/useAuth\'');
      
      // Salva o arquivo apenas se houve alterações
      if (newContent !== content) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log(`✅ Atualizado: ${path.relative(process.cwd(), filePath)}`);
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error(`❌ Erro ao processar ${filePath}:`, error.message);
    return false;
  }
}

function walkDir(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat && stat.isDirectory()) {
      results = results.concat(walkDir(fullPath));
    } else if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx')) {
      results.push(fullPath);
    }
  });
  
  return results;
}

console.log('🔍 Procurando e atualizando importações do useAuth...');
const files = walkDir(projectRoot);
let updatedCount = 0;

files.forEach(file => {
  if (processFile(file)) {
    updatedCount++;
  }
});

console.log(`\n✨ Concluído! ${updatedCount} arquivos foram atualizados.`);
