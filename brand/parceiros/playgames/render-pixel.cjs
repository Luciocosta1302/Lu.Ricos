// node render-pixel.cjs → pixel-enfeites.jpg, pixel-25.jpg, pixel-conquista.jpg, pixel-2027.jpg (1080×1350)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const n of ['enfeites','25','conquista','2027']){await p.goto('file://'+path.join(__dirname,'pixel.html')+'?p='+n);await p.waitForSelector('body[data-ok]');await p.waitForTimeout(300);
 await p.screenshot({path:path.join(__dirname,`pixel-${n}.jpg`),type:'jpeg',quality:93});}
await b.close();})();
