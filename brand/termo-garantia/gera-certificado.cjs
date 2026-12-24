// Gera o certificado simples em PDF (A5 deitado) com campos preenchíveis de nome e data.
// Uso: node gera-certificado.cjs [saida.pdf] [query]   ex.: node gera-certificado.cjs certificado-cronografo.pdf "produto=Pablo Raez Cronógrafo&meses=12"
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
(async()=>{
  const dir=__dirname;const out=process.argv[2]||'certificado-cronografo.pdf';const qs=process.argv[3]||'';
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:794,height:560}});
  await p.goto('file://'+path.join(dir,'certificado.html')+(qs?'?'+qs:''));await p.waitForSelector('body[data-ok]');await p.waitForTimeout(200);
  const campos=await p.$$eval('[data-campo]',els=>els.map(e=>{const r=e.getBoundingClientRect();return{nome:e.dataset.campo,pagina:0,x:r.left*.75,y:r.top*.75,w:r.width*.75,h:r.height*.75}}));
  const tmp=path.join(dir,'certificado-base.pdf');
  await p.pdf({path:tmp,width:'210mm',height:'148mm',printBackground:true,margin:{top:0,right:0,bottom:0,left:0}});
  await b.close();
  fs.writeFileSync(path.join(dir,'certificado-campos.json'),JSON.stringify(campos));
  execFileSync('python3',[path.join(dir,'campos.py'),tmp,path.join(dir,'certificado-campos.json'),path.join(dir,out)],{stdio:'inherit'});
})();
