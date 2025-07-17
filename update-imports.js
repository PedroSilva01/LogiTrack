const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

// Função para atualizar as importações em um arquivo
function updateImports(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    const originalContent = content;
    
    // Atualizar imports relativos
    content = content.replace(
      /from ['"]\.\.?\/contexts\/SupabaseAuthContext['"]/g,
      'from "@/contexts/useAuth"'
    );
    
    // Atualizar imports com alias @
    content = content.replace(
      /from ['"]@\/contexts\/SupabaseAuthContext['"]/g,
      'from "@/contexts/useAuth"'
    );
    
    // Salvar apenas se houver mudanças
    if (content !== originalContent) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Atualizado: ${path.relative(process.cwd(), filePath)}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`❌ Erro ao processar ${filePath}:`, error.message);
    return false;
  }
}

// Função para percorrer diretórios recursivamente
function processDirectory(directory) {
  try {
    const files = fs.readdirSync(directory);
    let updatedCount = 0;
    
    files.forEach(file => {
      const fullPath = path.join(directory, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        // Ignorar node_modules e pastas ocultas
        if (!file.startsWith('.') && file !== 'node_modules') {
          updatedCount += processDirectory(fullPath);
        }
      } else if (file.match(/\.(js|jsx|ts|tsx)$/)) {
        if (updateImports(fullPath)) {
          updatedCount++;
        }
      }
    });
    
    return updatedCount;
  } catch (error) {
    console.error(`Erro ao processar diretório ${directory}:`, error.message);
    return 0;
  }
}

console.log('🚀 Iniciando atualização de imports...');
const updatedFiles = processDirectory(srcDir);
console.log(`\n✅ Concluído! ${updatedFiles} arquivos foram atualizados.`);
