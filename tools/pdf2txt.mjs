import * as m from 'mupdf';import fs from 'fs';
const [,,inp,out]=process.argv;
const d=m.Document.openDocument(fs.readFileSync(inp),'application/pdf');let t='';
for(let i=0;i<d.countPages();i++)t+='\n[[s'+(i+1)+']]\n'+d.loadPage(i).toStructuredText().asText();
fs.writeFileSync(out,t);console.log('sayfa',d.countPages(),'karakter',t.length);
