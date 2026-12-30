// node render-natal.cjs → natal-post.jpg (1080×1350) e natal-story.jpg (1080×1920)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();
for(const [f,h] of [['post',1350],['story',1920]]){const p=await b.newPage({viewport:{width:1080,height:h}});
 await p.goto('file://'+path.join(__dirname,'natal.html')+'?f='+f);await p.waitForSelector('body[data-ok]');await p.waitForTimeout(250);
 await p.screenshot({path:path.join(__dirname,`natal-${f}.jpg`),type:'jpeg',quality:93});await p.close();}
await b.close();})();
