// node render-arte.cjs → arte-noel.jpg, arte-pixel.jpg, arte-bola.jpg, arte-festas.jpg (1080×1350)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const a of ['noel','pixel','bola','festas']){await p.goto('file://'+path.join(__dirname,'arte.html')+'?a='+a);await p.waitForSelector('body[data-ok]');await p.waitForTimeout(250);
 await p.screenshot({path:path.join(__dirname,`arte-${a}.jpg`),type:'jpeg',quality:93});}
await b.close();})();
