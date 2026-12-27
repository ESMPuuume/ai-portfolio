'use strict';
const {launch,assert}=require('./base.cjs'),T=require('../studio/core/teaching');
(async()=>{
 const {p,click,open,wait,el,shot,fill,run,save,load,text,end,browser}=await launch({size:[1366,768]});
 try{
   await open();await click('doorStart');const input='明天上午拿去给你，蓝色封皮的那本。';
   await fill('myReply',input);await click('noteGuide');await click('noteSave');await click('go:exam');await click('examLevel:4');await click('quizStart:vocabulary');
   const item=T.group('4','vocabulary')[0];
   await click('qPick:'+((item.ans+1)%item.choices.length));await click('qCheck');await shot('legacyMiss');
   await click('go:exam');await click('examLevel:3');await click('go:paperSet:q30');
   for(const [i,v] of [...'山伞身还灯'].entries())await fill('slot'+i,v);
   await click('sealSheet');await click('go:exam');await click('go:review:mistakes');
   await shot('bothReviews');
   assert((await el('go:river:finals').count())>0);assert((await el('trackInfo:'+item.k).count())>0);
   await click('studyTab:drafts');await click('dropReply:book');await click('confirmDropReply:book');
   const erased=await save();assert(!JSON.stringify(erased).includes(input));assert(!erased.campus.talks.book);
   assert(!erased.history.some(x=>x.page==='noteRoom'&&x.key==='book'));
   assert(erased.campus.events.some(x=>x.k==='finals'&&x.out==='miss'));assert(erased.events.some(x=>x.k===item.k&&x.out==='miss'));
   await load(erased);await click('go:review:history');const previous=await save();
   await click('forgetRecent:0');const next=await save();assert.equal(next.history.length,previous.history.length-1);
   await click('undoRecent');assert.deepEqual((await save()).history,previous.history);
   await click('go:river');await click('readTrail:finals');await click('reviewLater:finals');
   const d=await save(),scheduled=Number(d.campus.notes['later.finals']);assert(scheduled>Date.now());assert.equal(new Date(scheduled).getHours(),0);
   await click('reviewLater:finals');assert.equal((await save()).campus.notes['later.finals'],undefined);
   console.log('PASS: legacy and new mistakes coexist. Delete one private draft and related feedback without losing work elsewhere. Remove + undo a recent record. Set tomorrow and restore today.');
   await end()
 }catch(e){console.log((await text('#main')).slice(0,245));await shot('regressProblem');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1})
