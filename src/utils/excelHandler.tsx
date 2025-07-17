import { type ReactNode } from 'react';
// Criação de nova planilha
const ExcelJS = require('exceljs');

async function createReport(data) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Relatório');
  
  // Adicionar cabeçalhos
  worksheet.columns = [
    { header: 'ID', key: 'id' },
    { header: 'Nome', key: 'name' }
  ];
  
  // Adicionar dados
  worksheet.addRows(data);
  
  return await workbook.xlsx.writeBuffer();
}

// Adicionar teste básico
describe('Excel Generation', () => {
  it('should create valid XLSX buffer', async () => {
    const testData = [{id: 1, name: 'Test'}];
    const buffer = await createReport(testData);
    expect(buffer).toBeInstanceOf(ArrayBuffer);
  });
});