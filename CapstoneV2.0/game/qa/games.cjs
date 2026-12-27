const {launch}=require('./base.cjs'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const {browser,p,go,shot,click:c,issues,network}=await launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try{
 await go();await c('options');await c('reduce');await c('close');
 const flags=await p.evaluate(async()=>{
  const data=DATA.sounds,ctx=new OfflineAudioContext(1,48000,48000),stats=[];
  for(let [key,src] of [...Object.entries(data),['score',DATA.theme]]){
   let arr=Uint8Array.from(atob(src.split(',')[1]),x=>x.charCodeAt(0));
   const ch=await ctx.decodeAudioData(arr.buffer);let high=0;for(let x of ch.getChannelData(0))if(Math.abs(x)>high)high=Math.abs(x);
   stats.push({key,duration:ch.duration,high})
  }
  return {stats,auto:document.querySelectorAll('audio,video').length,voice:!!voice,music:!!track,mode:hear}
 });
 assert.ok(!flags.auto&&!flags.mode&&!flags.music&&!flags.voice);assert.equal(flags.stats.length,44);assert.ok(flags.stats.every(a=>a.duration>.15&&a.high>.005));fs.writeFileSync('proof/audio_metadata.json',JSON.stringify(flags.stats,null,2));
 console.log('Sound: 43 syllables and 1 music track decoded in muted Edge. No autoplay.');
 const move=async(what,where)=>{let get=s=>p.locator('[data-do="'+s+'"]').first().boundingBox(),a=await get(what),b=await get(where);assert.ok(a&&b);await p.mouse.move(a.x+40,a.y+38);await p.mouse.down();await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:12});await p.mouse.up();await p.waitForTimeout(145)};
 await c('echoMenu');
 for(let listen of [false,true]){
 if(listen)await c('mode:ear');
 for(let l=0;l<9;l++){
  await c('e:'+l);
  for(let k=0;k<14;k++){
   let done=await p.evaluate(()=>S.echo.done);if(done)break;
   let answer=await p.evaluate(()=>{
    let g=S.echo,r=g.q.rounds?.[g.idx],k=r?r.options.find(v=>changes(r.start,v).join(',')===String(r.d)):echoPlan(g.q,g.pos,g.lit)[0];
    return {index:echoPoints(g).findIndex(m=>m.k===k),num:echoPtsNow(g).findIndex(m=>m.k===k)+1,visible:$$('.pad').map(b=>b.innerText).join(' '),hear:g.listen}
   });
   if(listen)assert.ok(answer.hear&&!/[āīàáǐéǎA-Za-z]/.test(answer.visible));
   if((l+k)%4===0){await p.keyboard.press(String(answer.num));await p.keyboard.press('Space')}
   else{await c('stone:'+answer.index);await c('fly')}
   assert.ok(!await p.evaluate(()=>S.echo.wrong))
  }
  assert.deepEqual(await p.evaluate(()=>[S.echo.done,S.echo.stars,overlay]),[true,3,'win']);
  if(l===0&&!listen){await c('echoReview');await c('say:'+await p.evaluate(()=>recordSet[0][0]));
   const recRect=()=>p.locator('[data-do="rec"]').boundingBox();
   const beforeRec=await recRect();await c('rec');await p.waitForFunction(()=>recorder?.state==='recording');await p.waitForTimeout(460);
   const duringRec=await recRect();assert.ok(Math.abs(beforeRec.y-duringRec.y)<1,'Record button stays in place');
   await c('rec');await p.waitForFunction(()=>!!takeUrl);await c('playRec');await c('doneRec');
   assert.ok(await p.evaluate(()=>!takeUrl&&!recorder&&!micStream&&!voice&&!hear));console.log('Optional recording and discard: PASS (fake microphone only).')}
  await c('echoMenu');
 }
 }
 console.log('Echo 9/9 text and 9/9 listening via DOM, optimal paths.');await c('home');await c('shopMenu');
 for(let l=0;l<9;l++){
  await c('f:'+l);
  if(l===0){await move('addBud:R','rowF:0');assert.equal(await p.evaluate(()=>S.shop.rows[0]),'R');await c('bud:0:0');await c('undoF');await c('undoF')}
  if(l===5){await c('askF');await c('confirmF:0');await c('confirmF:1');await c('close')}
  for(let ix=0;ix<2;ix++){
   const v=await p.evaluate(()=>{let g=S.shop;return {mix:g.mix,goals:g.orders.map(o=>o.goal),moves:g.mix?[]:flowerPlan(g.rows,g.orders.map(o=>o.goal))}});
   if(v.mix){for(const z of v.goals.join(''))await c('addBud:'+z)}
   else {for(let [j,[a,b]] of v.moves.entries()){let from='bud:'+a.join(':'),to='bud:'+b.join(':');if(j===0)await move(from,to);else {await c(from);await c(to)}}}
   assert.ok(await p.evaluate(()=>S.shop.orders.every((o,i)=>sameRow(S.shop.rows[i],o.goal))));
   await c('deliver');await p.waitForFunction(()=>!!overlay);
   let result=await p.evaluate(()=>overlay);if(result==='phone'){await c('close');continue}
   assert.equal(result,'win');break
  }
  assert.deepEqual(await p.evaluate(()=>[S.shop.done,S.shop.stars,S.shop.l]),[true,3,l]);await c('shopMenu')
 }
 await c('ribbon:3');await c('home');await c('memories');await shot('earned');await p.reload();await p.waitForSelector('#boot',{state:'detached'});
 assert.deepEqual(await p.evaluate(()=>[progress('text'),progress('ear'),totalShop(),S.ribbon]),[27,27,27,3]);
 console.log('Flower 9/9 including drag & drop, clarification, both delivery changes, reward, reload.');assert.deepEqual(issues,[]);assert.deepEqual(network,[]);console.log('PASS')
} catch(e){console.error(e.message.slice(0,860));await shot('games-fail');console.log(await p.evaluate(()=>[page,overlay,S.echo?.l,S.shop?.l,document.body.innerText.slice(0,280)]));process.exitCode=1}finally{await browser.close()}
})()