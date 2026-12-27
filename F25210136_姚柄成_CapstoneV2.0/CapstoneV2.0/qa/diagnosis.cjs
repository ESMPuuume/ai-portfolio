'use strict';
const {launch,assert}=require('./base.cjs');
(async()=>{
 const {p,browser,open,click,fill,shot,text,save,load,wait,el,end}=await launch({size:[1280,720]});
 try{
 await open();await click('door:2');await click('doorStart');await click('examLevel:3');await click('go:paperSet:q30');
 for(let [i,v] of [...'三散身环登'].entries())await fill('slot'+i,v);
 await click('sealSheet');assert.match(await text('.reasonCard'),/声母是 sh/);await shot('initial');
 await click('inspectSlot:1');assert.match(await text('.reasonCard'),/散文/);
 await click('inspectSlot:2');assert.match(await text('.reasonCard'),/后鼻音/);await shot('nasal');
 const prof=await save();assert.equal(prof.campus.events.filter(e=>e.kind==='ear').length,0);
 await click('soundUnit:14');await shot('eneng');assert.match(await text('.phCompareUnit'),/shēn/);await click('back');
 await click('inspectSlot:2');await click('drill:finals');assert.match(await text('.sentenceSpan'),/shēn/);
 await click('trialPick:0');await click('checkTrial');await click('go:river:finals');await shot('retestNasal');
 assert.match(await text('.timeline'),/后鼻音/);
 await load(prof);await click('resume');await click('resetSheet');await click('sheetResetOK');
 for(let [i,v]of [...'山伞生还灯'].entries())await fill('slot'+i,v);
 await click('sealSheet');assert.match(await text('.reasonCard'),/学生/);await shot('homophone');
 const next=await save();assert.equal(next.campus.events.filter(e=>e.out==='solo').length,0);
 assert(next.campus.sheets.q30.tags.every(x=>['fix','miss'].includes(x)));
 console.log('PASS: same prompt, different wrong characters. Corrected answers retain identity. No hearing score from typing.');
 await end()
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,1000));process.exitCode=1})
