// node render-deseja.cjs → deseja-noel.jpg, deseja-pixel.jpg, deseja-bola.jpg, deseja-2027.jpg (1080×1350)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [a,n] of [['noel2','noel'],['pixel2','pixel'],['bola2','bola'],['ano2','2027']]){await p.goto('file://'+path.join(__dirname,'deseja.html')+'?a='+a);await p.waitForSelector('body[data-ok]');await p.waitForTimeout(250);
 await p.screenshot({path:path.join(__dirname,`deseja-${n}.jpg`),type:'jpeg',quality:93});}
await b.close();})();
