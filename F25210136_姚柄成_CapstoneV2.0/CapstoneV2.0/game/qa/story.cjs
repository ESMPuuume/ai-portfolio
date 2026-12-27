const {launch}=require('./base.cjs'),assert=require('assert/strict');
(async()=>{
const settings=process.argv.slice(2),l=+settings[0]||0,take=settings.includes('shot'),actual=settings.includes('actual'),reverse=settings.includes('reverse');
const {browser,p,go,shot,click:c,issues,network}=await launch();const sh=async n=>{if(take)await shot('s'+l+'-'+n,430)};
try{
 await go();if(!actual){await c('options');await c('reduce');await c('close')}
 await c('storyMenu');await c('style:'+l);await sh('cover');await c('beginS');await sh('start');await c('dismiss');await sh('street');
 for(let id of ['bench','bike','home']){await c('walk:'+id);await c('token:'+id)}
 await c('walk:shop');await p.waitForSelector('[data-do="accept"]');await sh('shop');await c('askWhy');await c('accept');await sh('accepted');
 if(reverse){await c('goPlace:mail');await c('dismiss');await c('walk:stop')}
 else{await c('goPlace:book');await p.waitForSelector('[data-do=borrowRight]');await sh('book');await c(l===2?'watchStore':'borrowWrong');await c('borrowRight');await c('goPlace:mail');await c('goPlace:stop')}
 await p.waitForSelector('.bus-row');await sh('time');await c('bus:'+2*l);for(let n=0;n<[3,3,12][l];n++)await c(l===0?'time:-5':'time:5');await c('meet');await sh('meet');
 if(reverse){await c('goPlace:book');await c('borrowRight')}
 await c('albumTask');await sh('photos');let a=await p.evaluate(()=>story().tiles);
 for(let j=0;j<6;j++){if(a[j]!==j){const k=a.indexOf(j);await c('tile:'+j);await c('tile:'+k);[a[j],a[k]]=[a[k],a[j]];await p.waitForTimeout(actual?370:34)}}
 await sh('order');await c('sealPhotos');await c('goPlace:shop');await c('packS');await c('giftBud:Y');await c('giftBud:W');await c('giftBud:Y');await sh('bouquet');await c('packGift');await c('cardTask');await c('reply:'+l);await sh('card');await c('signCard');await c('goPlace:stop');await p.waitForSelector('[data-do=takeS]');await sh('ning');await c('takeS');await sh('zoom');for(let j=0;j<8;j++)await c('zoom:-1');
 if(l===2){
  await c('shutter');assert.ok(!await p.evaluate(()=>story().done));
  await c('zoom:1');await c('zoom:1');await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowRight');
  assert.ok(await p.evaluate(()=>checkShot(story().shot,2).every(x=>x[1])))
 }
 await sh('frame');await c('shutter');await p.waitForSelector('.finished-print');await sh('end');
 const prom=p.waitForEvent('download',{timeout:5000});await c('savePic:'+l);let dl=await prom;await dl.saveAs('proof/card'+l+'.png');await c('bonus');await c('close');await c('home');await c('memories');await sh('mem');
 assert.equal(await p.evaluate(()=>S.ended.at(-1)),l);assert.deepEqual(issues,[]);assert.deepEqual(network,[]);console.log('PASS story',l,{reverse,actual})
} catch(e){console.error(e.message.slice(0,900));await shot('fail'+l);console.log(await p.evaluate(()=>[page,overlay,story()?.loc,document.body.innerText.slice(0,290)]));process.exitCode=1}finally{await browser.close()}
})()