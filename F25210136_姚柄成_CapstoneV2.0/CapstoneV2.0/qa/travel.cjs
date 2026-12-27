'use strict';
const {launch,assert}=require('./base.cjs');
(async()=>{
 const mode=process.argv.includes('--plain'),path=process.env.ZHIYAN_OFFLINE||(mode?'studio/build/Studio.html':'studio/build/Travel.html');
 const {p,text,wait,open,click,fill,el,shot,save,end,browser}=await launch({page:path,size:[1366,755]});
 try{
   p.setDefaultTimeout(50000);
   await open();await click('doorStart');await fill('myReply','我没还书。');await click('noteGuide');await click('noteAI');assert.match(await text('.noteStrategy'),/学习提示|提示/);
   await click('go:translate');await fill('translateText','我还没还书。');await click('translateNow');
   if(!mode){
      await p.waitForFunction(()=>document.querySelector('#transOut')?.innerText.toLowerCase().includes('book'),null,{timeout:52000});
      await shot('travelTrans');console.log('OPUS-MT:',(await text('#transOut')).trim().slice(0,105));
   }else{await wait(490);await shot('coreTrans');console.log('basic route:',(await text('#main')).trim().split('\n').slice(-8).join('/'))}
   await click('go:materials');await click('textId:notice');await click('askExample:0');
   await p.waitForSelector('.readingMark',{timeout:49000});const st=await text('.readerThread');
   assert.match(await text('.readingMark'),/抽中的人下周一/);
   if(!mode)assert.match(st,/本地语义检索/);
   console.log('reading method:',st.trim().slice(-90));await shot(mode?'coreRead':'travelRead');
   await click('go:games');const f=p.frameLocator('#qcFrame');
   await click('shopMenu',0,f);await click('counter',0,f);await click('stemTake:R',0,f);
   await click('go:river');assert.equal((await save()).campus.game.counter.row,'R');
   console.log('PASS',mode?'base package':'offline travel package','teaching, reader, game and export.');
   await end()
 }catch(e){await shot(mode?'coreProblem':'travelProblem');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,1050));process.exitCode=1})
