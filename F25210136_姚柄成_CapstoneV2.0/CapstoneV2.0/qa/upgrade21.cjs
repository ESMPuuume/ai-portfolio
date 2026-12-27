'use strict';
// Optional compatibility test. Uses two temporary browser profiles and fixture text only.
const {launch,assert}=require('./base.cjs');
(async()=>{
 if(!process.argv[2])throw Error('Pass the path of an unmodified Zhiyan 2.1 basic HTML file.');
 const old=await launch({page:process.argv[2],proof:false}),note='旧版档案迁移测试。明天我把书还到图书馆。';
 let data;
 try{
  const {open,click:c,fill,run,p,save}=old;
  await open();await c('door:2');await c('doorStart');await run('examLevel:4');await run('quizStart:vocabulary');await c('qPick:0');await c('qCheck');
  await run('go:dict');await fill('lookupText','图书馆');await c('dictSearch');await old.el('saveLookup').waitFor();await c('saveLookup');
  await run('go:materials');await run('textId:notice');await run('askExample:0');await p.waitForSelector('.readingMark');await run('newDraft:free');await fill('composeText',note);await c('storeDraft');await old.wait(220);
  data=await save();assert(data.campus&&data.drafts[0].text===note&&data.vocab.length&&data.files.length&&data.events.length);
  await old.end()
 }finally{await old.browser.close()}
 const next=await launch({size:[1366,768]});
 try{
  await next.open();await next.load(data);await next.shot('migrate21');
  const after=await next.save();
  for(const k of ['campus','vocab','events','history','files','drafts','exams','convos','level','last'])assert.deepEqual(after[k],data[k],k+' changed');
  await next.click('resume');await next.p.waitForSelector('#composeText');assert.equal(await next.value('#composeText'),note);await next.shot('migrate21Write');
  await next.end();
  console.log('PASS: authentic 2.1 export imported into 2.2. Preserved vocabulary, reader, drafts and resume, quiz, study events and history. Synthetic data only.')
 }finally{await next.browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1})
