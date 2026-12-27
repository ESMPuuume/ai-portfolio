'use strict';
const {launch,assert,fs}=require('./base.cjs'),{inspect}=require('./typography.cjs');
(async()=>{
 const l=await launch({motion:'no-preference',size:[1024,768]}),{open,p,click,fill,run,shot,wait,end}=l;
 const out=[];
 try{
  await open();await click('doorStart',260);await fill('myReply','今天下午上课，明天早上我把书还给你。');
  const cdp=await p.context().newCDPSession(p);
  for(const [w,h,rate] of [[1024,768,1],[1024,692,1],[1024,618,1],[819,552,1.25],[683,449,1.5],[1024,692,1.5],[960,655,1],[1366,705,1.25],[1920,1010,1],[2560,1440,1]]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:rate,mobile:false});
   await wait(185);const b=await p.evaluate(inspect);
   assert.equal((await p.inputValue('#myReply')).startsWith('今天下午'),true);
   const s=await p.evaluate(()=>{
    const a=document.querySelector('.navitem.on').getBoundingClientRect(),b=document.querySelector('.railPill').getBoundingClientRect();
    return [innerWidth,innerHeight,devicePixelRatio,+(Math.max(Math.abs(a.top-b.top),Math.abs(a.bottom-b.bottom))).toFixed(2)]
   });
   out.push({w,h,rate,measured:s,glyphs:b.count,issues:b.problems});
   assert.equal(s[0],w);assert.equal(s[1],h);assert.equal(s[2],rate);assert(s[3]<2);
   if([1024,683,819].includes(w))await shot('DPI-'+w+'-'+h+'-'+rate,80)
  }
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  await p.setViewportSize({width:1024,height:692});await wait(115);
  await p.locator('#myReply').focus();
  const turns=[];
  for(let j=0;j<76;j++){
   let w=Math.round(1118+310*Math.sin(2*Math.PI*j/75)),h=Math.round(658+133*Math.cos(4*Math.PI*j/75));
   await p.setViewportSize({width:w,height:h});
   await p.evaluate(()=>new Promise(y=>requestAnimationFrame(()=>requestAnimationFrame(()=>y(true)))));
   const a=await p.evaluate(()=>{
    const t=document.querySelector('#myReply'),root=document.querySelector('#app'),active=document.querySelector('.navitem.on'),pill=document.querySelector('.railPill');
    return {w:innerWidth,h:innerHeight,stay:document.activeElement===t&&t?.value.startsWith('今天下午'),edge:Math.abs(active.getBoundingClientRect().top-pill.getBoundingClientRect().top),width:Math.abs(root.getBoundingClientRect().width-innerWidth),height:Math.abs(root.getBoundingClientRect().height-innerHeight),count:document.querySelectorAll('.navitem.on').length}
   });turns.push(a);
  }
  fs.writeFileSync('checks/resize.json',JSON.stringify({out,turns}));
  const wrong=turns.filter(a=>!a.stay||a.edge>1.7||a.width>2||a.height>2||a.count!==1);
  console.log('DPI probes',out.length,'glyph flags',out.filter(a=>a.issues.length).map(a=>[a.w,a.issues[0]]),'resize steps',turns.length,'errors',wrong.length,wrong.slice(0,2));
  assert(!wrong.length&&!out.some(x=>x.issues.length));
  await p.setViewportSize({width:1024,height:692});await click('go:dict',100);await click('go:translate',46);await click('go:materials',58);await click('go:practice:talk',44);await click('go:practice:write',300);
  assert.equal(await p.locator('.zyMenu .navitem.on').getAttribute('data-do'),'go:practice:write');assert.equal(await p.locator('.zyMenu').count(),1);
  await p.emulateMedia({reducedMotion:'reduce'});await click('go:dict',200);
  assert(await p.evaluate(()=>document.querySelector('.railPill').getAnimations().length===0));
  console.log('PASS rapid tool changes and reduced motion');
  await end()
 }finally{await l.browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,580));process.exitCode=1})
