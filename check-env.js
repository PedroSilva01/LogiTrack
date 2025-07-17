console.log('=== Node.js Environment Check ===');
console.log(`Node.js version: ${process.version}`);
console.log(`Platform: ${process.platform} ${process.arch}`);
console.log(`Current directory: ${process.cwd()}`);
console.log('Environment variables:');
console.log(`- NODE_ENV: ${process.env.NODE_ENV || 'not set'}`);
console.log(`- CI: ${process.env.CI || 'not set'}`);
console.log(`- JEST_WORKER_ID: ${process.env.JEST_WORKER_ID || 'not set'}`);

console.log('\n=== Checking file system ===');
const fs = require('fs');
const path = require('path');

const testFiles = [
  'package.json',
  'jest.config.js',
  'jest-minimal.config.js',
  'src/__tests__/basic.test.js',
  'src/__tests__/simple-sum.test.js',
  'src/__tests__/accessibility.test.jsx'
];

testFiles.forEach(file => {
  const fullPath = path.resolve(process.cwd(), file);
  const exists = fs.existsSync(fullPath) ? '✅' : '❌';
  console.log(`${exists} ${file} (${fullPath})`);
});

console.log('\n=== Test complete ===');
