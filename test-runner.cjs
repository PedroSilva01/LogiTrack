const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Função para encontrar arquivos de teste
function findTestFiles(dir) {
  const testFiles = [];
  
  function traverse(currentPath) {
    const files = fs.readdirSync(currentPath);
    
    files.forEach(file => {
      const fullPath = path.join(currentPath, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        traverse(fullPath);
      } else if (file.endsWith('.test.js') || file.endsWith('.test.jsx')) {
        testFiles.push(fullPath);
      }
    });
  }
  
  traverse(dir);
  return testFiles;
}

// Executar testes
function runTests() {
  const testFiles = findTestFiles(path.join(__dirname, 'src'));
  
  console.log('Arquivos de teste encontrados:');
  testFiles.forEach(file => console.log(file));
  
  try {
    testFiles.forEach(file => {
      console.log(`\nExecutando testes em ${file}`);
      execSync(`npx jest ${file}`, { stdio: 'inherit' });
    });
    console.log('\nTodos os testes concluídos com sucesso!');
  } catch (error) {
    console.error('\nAlguns testes falharam.');
    process.exit(1);
  }
}

runTests(); 