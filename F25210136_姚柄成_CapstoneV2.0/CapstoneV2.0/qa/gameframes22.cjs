'use strict';
const {launch,assert,fs}=require('./base.cjs'),{inspect}=require('./typography.cjs');
(async()=>{
 const lab=await launch({size:[1366,762]});
 const {open,p,click,wait,shot,el,end}=lab,log=[];
 try{
  await open();await click('doorSkip');await click('go:games',650);
  const f=await p.locator('#qcFrame').elementHandle().then(el=>el.contentFrame());
  const g=async(name,pause=310)=>click(name,pause,f);
  async function see(route){
   for(const [w,h] of [[780,492],[819,552],[1024,576],[1024,696],[1024,768],[1366,762],[1600,910]]){
    await p.setViewportSize({width:w,height:h});
    await p.waitForFunction(w=>document.querySelector('#qcFrame').offsetWidth===w,w,{timeout:3200});
    await f.waitForFunction(w=>innerWidth===w&&Math.abs(document.querySelector('#app').getBoundingClientRect().width-Math.min(innerWidth,innerHeight*1440/810))<.8,w,{timeout:3200});
    await f.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))));
    await wait(155);
    const sheet=await f.evaluate(inspect),other=await f.evaluate(()=>{
     const app=document.querySelector('#app').getBoundingClientRect();
     const edge=Math.max(0,-app.left,-app.top,app.right-innerWidth,app.bottom-innerHeight);
     const hidden=Array.from(document.querySelectorAll('button')).filter(el=>{
      const b=el.getBoundingClientRect();
      return el.offsetWidth>0&&el.offsetHeight>0&&getComputedStyle(el).visibility!=='hidden'&&el.innerText.trim()&&Math.max(0,-b.left,-b.top,b.right-innerWidth,b.bottom-innerHeight)>2
     }).map(el=>el.dataset.do);
     // The .slab and the launch emblem extend beyond the hit target by design.
     // Measure real glyph bounds separately. Keep decoration overflow in the raw results.
     const art=[],overflow=[];
     for(const b of document.querySelectorAll('.pad[data-do^="stone:"],[data-do="fly"].qc-key')){
       if(!b.offsetWidth)continue;
       const actual=b.querySelector('.qc-type')||b.querySelector(':scope > span:not(.slab)');
       if(!actual||!actual.innerText.trim())continue;
       const rg=document.createRange();rg.selectNodeContents(actual);
       const v=rg.getBoundingClientRect(),box=b.getBoundingClientRect(),error=Math.max(box.left-v.left,box.top-v.top,v.bottom-box.bottom,v.right-box.right);
       if(error>1.8||v.width<1||v.height<1)overflow.push([b.dataset.do,error]);
       else if(getComputedStyle(b).overflow==='visible')art.push(b.dataset.do)
     }
     return {edge,hidden,art,overflow}
    });
    const decorations=sheet.problems.filter(([kind,id])=>['wide','tall'].includes(kind)&&other.art.includes(id));
    sheet.problems=sheet.problems.filter(t=>!decorations.includes(t));
    log.push({route,w,h,...sheet,...other,decorations});
    if(w===780&&['echo-menu','one','maze','flower','story','dialogue'].includes(route))await shot('smallGame-'+route,16)
   }
  }
  await see('hub');await g('echoMenu');await see('echo-menu');await g('e:0');await see('one');await g('echoMenu');
  await g('e:7');if(await el('goE:7',f).count())await g('goE:7');await see('maze');await g('echoMenu');await g('home');
  await g('shopMenu');await see('flower-menu');await g('f:3');await see('flower');await g('shopMenu');await g('home');
  await g('storyMenu');await g('style:1');await see('story');await g('beginS',620);await see('map');
  await g('dismiss');await g('taskGuide',350);await el('askWhy',f).waitFor({timeout:8500});await see('dialogue');
  await g('askWhy',420);await see('memory');
  await g('accept',370);await see('response');
  fs.writeFileSync('checks/game-boxes.json',JSON.stringify(log));
  const err=log.filter(t=>t.problems.length||t.overflow.length||t.edge>2||t.hidden.length);console.log('screens',log.length,'flags',err.length,JSON.stringify(err.slice(0,1)).slice(0,450));
  await end();assert.equal(err.length,0)
 }finally{await lab.browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,540));process.exitCode=1})
