// Gera termo-base.pdf (A4) a partir de termo.html e salva a posição dos campos em campos.json (em pontos PDF).
// Depois: python3 campos.py  → termo-garantia.pdf com campos preenchíveis.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{
  const dir=__dirname;const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:794,height:1123}});
  await p.goto('file://'+path.join(dir,'termo.html'));await p.waitForSelector('body[data-ok]');await p.waitForTimeout(200);
  const campos=await p.$$eval('[data-campo]',els=>els.map(e=>{const pg=e.closest('.pg');const pr=pg.getBoundingClientRect();const r=e.getBoundingClientRect();return{nome:e.dataset.campo,pagina:[...document.querySelectorAll('.pg')].indexOf(pg),x:r.left-pr.left,y:r.top-pr.top,w:r.width,h:r.height}}));
  // 1 px CSS = 0,75 pt
  fs.writeFileSync(path.join(dir,'campos.json'),JSON.stringify(campos.map(c=>({nome:c.nome,pagina:c.pagina,x:c.x*.75,y:c.y*.75,w:c.w*.75,h:c.h*.75})),null,1));
  await p.pdf({path:path.join(dir,'termo-base.pdf'),format:'A4',printBackground:true,margin:{top:0,right:0,bottom:0,left:0}});
  await p.screenshot({path:path.join(dir,'termo-preview.png'),fullPage:true});
  await b.close();
})();
