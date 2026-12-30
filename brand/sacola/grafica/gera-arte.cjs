// Gera sacola-arte-final.pdf (frente + verso, 166×226 mm com sangria, vetorial) e prévias com guias.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const dir=__dirname;const b=await chromium.launch();const p=await b.newPage({viewport:{width:628,height:855}});
 await p.goto('file://'+path.join(dir,'arte-final.html'));await p.waitForSelector('body[data-ok]');await p.waitForTimeout(300);
 await p.pdf({path:path.join(dir,'sacola-arte-final.pdf'),preferCSSPageSize:true,printBackground:true});
 await p.goto('file://'+path.join(dir,'arte-final.html?guia=1'));await p.waitForSelector('body[data-ok]');await p.waitForTimeout(300);
 await p.pdf({path:path.join(dir,'sacola-arte-final-com-guias.pdf'),preferCSSPageSize:true,printBackground:true});
 await b.close();})();
// Ficha técnica A4 (usa prev-1.png e prev-2.png, gerados a partir do PDF com guias)
(async()=>{const {execFileSync}=require('child_process');const dir=__dirname;
 await new Promise(r=>setTimeout(r,4000));
 execFileSync('pdftoppm',['-r','110','-png',path.join(dir,'sacola-arte-final-com-guias.pdf'),path.join(dir,'prev')]);
 const b=await chromium.launch();const p=await b.newPage();
 await p.goto('file://'+path.join(dir,'ficha.html'));await p.waitForSelector('body[data-ok]');await p.waitForTimeout(300);
 await p.pdf({path:path.join(dir,'sacola-ficha-tecnica.pdf'),preferCSSPageSize:true,printBackground:true});await b.close();})();
