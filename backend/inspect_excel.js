const ExcelJS = require('exceljs');

async function inspect() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile('C:/Jumper/BatePontos/excel_model/Folha Bate Pontos sample.xlsx');
  
  const ws = wb.worksheets[0];
  console.log('Sheet name:', ws.name);
  console.log('Dimensions:', ws.dimensions);
  
  for (let r = 1; r <= 40; r++) {
    const row = ws.getRow(r);
    const cells = [];
    for (let c = 1; c <= 8; c++) {
      const cell = row.getCell(c);
      const addr = cell.address;
      const val = cell.value ?? '';
      const type = cell.type;
      cells.push(`${addr}="${val}"(t=${type})`);
    }
    console.log(`Row ${String(r).padStart(2)}: ${cells.join(' | ')}`);
  }
}
inspect().catch(console.error);
