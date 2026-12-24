// node render-grande.cjs → natal8bit-post.jpg (1080×1350) e natal8bit-story.jpg (1080×1920)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();
for(const [f,h] of [['post',1350],['story',1920]]){const p=await b.newPage({viewport:{width:1080,height:h}});
 await p.goto('file://'+path.join(__dirname,'grande.html')+'?f='+f);await p.waitForSelector('body[data-ok]');await p.waitForTimeout(300);
 await p.screenshot({path:path.join(__dirname,`natal8bit-${f}.jpg`),type:'jpeg',quality:93});await p.close();}
await b.close();})();
