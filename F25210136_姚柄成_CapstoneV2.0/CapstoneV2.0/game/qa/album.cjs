'use strict';
const assert=require('node:assert/strict'),{launch}=require('./base.cjs');
(async()=>{
 const {browser,p,go,click:c,shot,issues,network}=await launch();
 const state=async()=>await p.evaluate(()=>JSON.stringify(S));
 const esc=()=>p.keyboard.press('Escape');
 const verify=async(label)=>{
  const r=await p.evaluate(()=>{
   const errors=[],root=app.getBoundingClientRect();
   const m=overlay?modal:scene;
   for(const el of m.querySelectorAll('button:not(:disabled)')){
    const box=el.getBoundingClientRect();if(!box.width||el.closest('[inert]')||getComputedStyle(el).pointerEvents==='none')continue;
    const top=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
    if(!el.contains(top)||box.left<root.left-2||box.right>root.right+2||box.top<root.top-2||box.bottom>root.bottom+2)errors.push([el.dataset.do,top?.className??'off',box.left,box.top,box.bottom,box.right]);
   }
   return errors
  });assert.deepEqual(r,[],label)
 };
 try{
  await go();await c('storyMenu');await c('beginS',400);await c('dismiss');await c('walk:shop');await c('askWhy',550);await verify('old print in conversation');await shot('a-rain',0);
  const initial=await state();await c('printAt:1',390);await verify('one photo');await c('flipPrint',540);await shot('a-whyback',50);await esc();
  assert.equal(await state(),initial);assert.ok(await p.evaluate(()=>!!$('.rain-slip')&&!!$('.talkbox')));
  await c('accept');await c('goPlace:book');await c('lexicon',330);await verify('words');await shot('a-word',50);
  await esc();await c('borrowRight');await c('goPlace:mail');await c('goPlace:stop');await c('bus:2');for(let n=0;n<3;n++)await c('time:5');
  await c('meet');await c('albumTask',400);await c('tile:1',400);await verify('desk');
  await p.evaluate(()=>{scene.scrollLeft=30;scene.scrollTop=30});
  assert.deepEqual(await p.evaluate(()=>[scene.scrollLeft,scene.scrollTop]),[0,0],'Stage must not scroll with focused album tiles');
  const selected=await state();await c('printAt:0',440);
  const sources=new Set(),notes=new Set();
  for(let j=0;j<6;j++){
   const ref=await p.evaluate(()=>({id:albumView.ids[albumView.j],back:albumView.back,source:getComputedStyle($('.print-front .photo')).backgroundImage.slice(-350),year:$('.print-margin').textContent,note:$('.scribble').textContent}));
   assert.equal(ref.back,false);assert.equal(ref.year,'');assert.ok(ref.source.length>170);
   assert.doesNotMatch(ref.note,/第[一二三四五六]年/);sources.add(ref.source);notes.add(ref.note);
   await shot('a-front-'+ref.id,245);
   await verify('print '+j);
   await p.keyboard.press('Space');await p.waitForTimeout(515);assert.equal(await p.evaluate(()=>albumView.back),true);
   if(ref.id===2||ref.id===4)await shot('a-back-'+ref.id,30);
   await p.keyboard.press('ArrowRight');
  }
  assert.equal(sources.size,6);assert.equal(notes.size,6);
  assert.equal(await p.evaluate(()=>albumView.j),0);
  await p.waitForTimeout(365);await p.mouse.move(560,425);await p.mouse.down();await p.mouse.move(917,438,{steps:14});await p.mouse.up();await p.waitForTimeout(355);
  assert.equal(await p.evaluate(()=>albumView.j),5);assert.equal(await p.evaluate(()=>albumView.back),false);
  await p.mouse.click(103,145);assert.equal(await p.evaluate(()=>overlay),'');assert.equal(await state(),selected);await c('tile:1');
  console.log('PASS close from dialogue, borrow/return pop-up, six unique photos & notes, year concealed, keyboard and swipe, pinned print, exact preservation of selection and progress.');
  const tiles=await p.evaluate(()=>story().tiles);
  for(let j=0;j<6;j++)if(tiles[j]!==j){const k=tiles.indexOf(j);await c('tile:'+k);await c('tile:'+j,410);[tiles[j],tiles[k]]=[tiles[k],tiles[j]]}
  await c('sealPhotos',560);await shot('a-complete',60);await c('printAt:4',400);assert.equal(await p.locator('.print-margin').innerText(),'第五年');
  await c('close');assert.equal(await p.evaluate(()=>overlay),'photosOk');await c('street');await c('bag');await c('printAt:0',400);await esc();
  assert.equal(await p.evaluate(()=>overlay),'bag');await esc();await c('walk:shop');await c('packS');await c('giftBud:Y');await c('giftBud:Y');await c('giftBud:W');await c('packGift');await c('cardTask');
  const text='其实，杯子磕了一点也没关系。<b>等你。</b>';
  await p.locator('#writing').fill(text);await c('signCard');await c('goPlace:stop');await c('takeS',300);for(let i=0;i<8;i++)await c('zoom:-1');
  await c('shutter');await p.waitForSelector('.finished-print');await c('printAt:0',420);await c('turnPrint:-1',350);
  assert.equal(await p.locator('.print-margin').innerText(),'第七年');
  assert.ok(await p.evaluate(()=>['width','height','top','left'].every(k=>$('.print-front .final-photo i').style[k]===$('.finished-print .final-photo i').style[k])));
  await shot('a-7',150);
  await c('flipPrint',565);assert.equal(await p.locator('.scribble').textContent(),text);assert.equal(await p.locator('.scribble b').count(),0);
  for(const [width,height] of [[1440,810],[1366,768],[1280,620],[1024,768]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(150);await verify('reverse '+width);
   await c('turnPrint:1',355);await verify('square '+width);await c('turnPrint:-1',355);await verify('wide '+width);await c('flipPrint',550)
  }
  await esc();assert.equal(await p.evaluate(()=>page),'ending');await c('home');await c('memories');await c('endBook');await c('printAt:0');await c('turnPrint:-1');await esc();
  assert.equal(await p.evaluate(()=>S.ended.length),1);assert.deepEqual(issues,[]);assert.deepEqual(network,[]);
  console.log('PASS letter, bag, camera, seventh photo with player crop, escaped writing, four viewport sizes, return to selected ending and reopened album.')
 }catch(e){console.error(e.stack.slice(0,800));console.error(await p.evaluate(()=>[page,overlay,document.body.innerText.slice(-240)]));await shot('photo-failure');process.exitCode=1}
 finally{await browser.close()}
})()
