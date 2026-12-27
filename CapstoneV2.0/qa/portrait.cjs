'use strict';
const {launch,assert,fs}=require('./base.cjs');
(async()=>{
 const {p,browser,wait,el,click,shot,open,end}=await launch({size:[1440,855],motion:'no-preference'});
 try{
  await open();await click('doorSkip');await click('go:games',520);
  const f=p.frameLocator('#qcFrame'),g=async(k,d=340)=>{await click(k,d,f)};
  const sc=await p.locator('#qcFrame').elementHandle().then(t=>t.contentFrame());
  await g('storyMenu');await g('style:1');await shot('story_00');await g('beginS',550);await shot('story_01');await g('dismiss',340); await g('taskGuide',490);
  await el('askWhy',f).waitFor({timeout:9000});await shot('story_02');
  await sc.evaluate(()=>{
   const stand=document.querySelector('#talk .speaker');const size=x=>[x.x,x.y,x.width,x.height].map(v=>+v.toFixed(3));
   globalThis.frames22=[];globalThis.sampling=true;
   function measure(){
    const now=document.querySelector('#talk .speaker');const layers=[...now.querySelectorAll(':scope>i')];
    const frame={time:Math.round(performance.now()),same:now===stand,rect:size(now.getBoundingClientRect()),actors:layers.map(i=>[i.className,...size(i.getBoundingClientRect()),getComputedStyle(i).transform,Math.round(+getComputedStyle(i).opacity*100)])};
    if(globalThis.frames22.length<3600)globalThis.frames22.push(frame);
    if(globalThis.sampling)requestAnimationFrame(measure)
   }
   measure()
  });
  await g('askWhy',280);await shot('story_03');await g('accept',320);await shot('story_04');
  const data=await sc.evaluate(()=>{globalThis.sampling=false;return globalThis.frames22});
  fs.writeFileSync('checks/portrait-positions.json',JSON.stringify(data));
  assert(data.length>6);assert(data.every(x=>x.same));assert.equal(new Set(data.map(t=>t.rect.join())).size,1);
  assert.equal(new Set(data.flatMap(t=>t.actors.map(a=>a.slice(1,5).join()))).size,1);
  assert(data.every(t=>t.actors.every(a=>a[5]==='none')));
  assert(data.some(t=>t.actors.length===2&&t.actors.some(row=>row[6]>0&&row[6]<100)));
  assert.equal(data.at(-1).actors.length,1);
  console.log('PASS',data.length,'frames across two dialogue changes, constant stage',data[0].rect,'two-layer fades',data.filter(t=>t.actors.length===2).length,'frames');
  await end()
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,1000));process.exitCode=1})
