const { execSync } = require('child_process');

try {
  console.log('Iniciando testes...');
  
  // Executar Jest com configurações padrão
  execSync('npx jest', { 
    stdio: 'inherit' 
  });
  
  console.log('Testes concluídos com sucesso!');
} catch (error) {
  console.error('Falha nos testes:', error.message);
  process.exit(1);
} 