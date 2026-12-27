'use strict';
const {launch,assert}=require('./base.cjs');
(async()=>{
 const lab=await launch({size:[1280,695]});
 const {p,open,click,el,end,run,wait}=lab;
 try{
  await open();await click('door:0');await click('doorStart');
  const selected=async(to)=>{
   await wait(80);
   const active=p.locator('.zySide .navitem.on');assert.equal(await active.count(),1);
   assert.equal(await active.getAttribute('data-do'),to);
   assert.equal(await p.locator('aside.toolshelf,.toolshelf').count(),0)
  };
  await click('go:exam');await click('examLevel:1');if(!await el('go:first').count())await click('examSection:read');await click('go:first');await selected('go:exam');
  await click('go:courses');await click('shelfStage:0');await click('go:first');await selected('go:courses');
  if(!await el('go:practice:talk').count())await click('toolsMore');
  await click('go:practice:talk');await selected('go:practice:talk');await click('go:noteRoom:shift');await selected('go:practice:talk');
  await click('go:practice:write');await selected('go:practice:write');await click('go:noteRoom:home');await selected('go:practice:write');
  await click('back');await selected('go:practice:write');await click('forward');await selected('go:practice:write');
  await click('go:materials');await selected('go:materials');
  if(await el('go:noteRoom:home').count())await click('go:noteRoom:home');else await run('go:noteRoom:home');
  await selected('go:materials');await click('go:practice:write');await click('go:write');await selected('go:practice:write');
  await click('go:practice:talk');await click('newChat:cinema');await selected('go:practice:talk');
  await end();console.log('PASS: one active navigation item throughout, shared picture activity from HSK and Courses, dual-purpose poetry entry from reading/writing, back and forward, messages, chat and writing.')
 }finally{await lab.browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
