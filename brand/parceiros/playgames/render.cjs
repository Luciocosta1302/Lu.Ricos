// node render.cjs → post-1..4.jpg (1080×1350)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const n of [1,2,3,4]){await p.goto('file://'+path.join(__dirname,'post.html')+'?p='+n);await p.waitForSelector('body[data-ok]');await p.waitForTimeout(250);
 await p.screenshot({path:path.join(__dirname,`post-${n}.jpg`),type:'jpeg',quality:93});}
await b.close();})();
