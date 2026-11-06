import fs from 'node:fs/promises';
import path from 'node:path';
import { FileBlob, SpreadsheetFile } from '@oai/artifact-tool';
const dir = 'C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat';
const files = (await fs.readdir(dir)).filter(f => f.endsWith('.xlsx'));
const results = [];
for (const name of files) {
  const wb = await SpreadsheetFile.importXlsx(await FileBlob.load(path.join(dir, name)));
  const summary = await wb.inspect({kind:'workbook,sheet,table',maxChars:4000,tableMaxRows:2,tableMaxCols:4,tableMaxCellChars:100});
  console.log(JSON.stringify({file:name,summary:summary.ndjson}));
  const sheets=[];
  for (const sheet of wb.worksheets.items) {
    const values=sheet.getRange('A1:AZ120').values;
    const rows=values.map((r,i)=>({row:i+1,cells:r.map((value,j)=>({column:j+1,value})).filter(c=>c.value!==null&&c.value!==undefined&&c.value!=='')})).filter(r=>r.cells.length);
    sheets.push({name:sheet.name,rows});
  }
  results.push({file:name,sheets});
}
await fs.writeFile(new URL('./survey-extract.json',import.meta.url),JSON.stringify(results,null,2),'utf8');
console.log(JSON.stringify(results));
