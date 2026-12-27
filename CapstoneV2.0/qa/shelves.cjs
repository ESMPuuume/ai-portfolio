'use strict';
const {launch,assert}=require('./base.cjs');
(async()=>{
 const {browser,p,wait,shot,click,el,fill,text,value,save,load,run,open,end}=await launch({size:[1366,731]});
 try{
 await open();await click('doorSkip');await click('go:courses');
 const anchor=(await save()).level;await shot('shelf');assert.equal(await p.locator('.bandOption.on').getAttribute('data-do'),'shelfStage:2');
 for(let i=0;i<5;i++){await click('shelfStage:'+i);const rows=p.locator('.leafRow');assert.equal(await rows.count(),5);console.log(i,await rows.first().innerText());if(i===3)await shot('shelf3')}
 assert.equal((await save()).level,anchor);await click('go:noteRoom:home');await click('back');await click('theme');await shot('shelf4');await click('theme');await click('language');await click('shelfStage:0');await shot('shelf0');await click('language');
 await click('go:practice:talk');await shot('talk');await click('go:noteRoom:milk');await shot('milk2');await click('back');await click('go:practice:write');await shot('write');await click('go:noteRoom:book');await click('back');
 for(const a of ['go:materials','go:translate','go:dict']){await click(a);await shot(a.split(':')[1]+'0')}
 const find=async q=>{await fill('lookupText',q);await click('dictSearch');await p.waitForSelector('.lexBody',{timeout:3500})};
 for(const [q,name] of [['明天的会议提前半小时。','dict1'],['银行','dict2'],['我得跑得快一点。','dict3'],['得','dict4'],['航天员','dict5'],['图书馆','dict6']]){await find(q);await shot(name);if(q==='得'){await click('usage:2');assert.match(await text('.lexBody'),/能愿动词/);await click('usage:1');assert.match(await text('.lexBody'),/得分/);await click('usage:0');assert.match(await text('.lexBody'),/补语|complement/)}console.log(q,(await text('#lookupResult')).replaceAll('\n',' ').slice(0,105))}
 await click('saveLookup');await click('dictWrite');await shot('wordwriting');await click('back');await click('theme');await shot('dictnight');
 await end();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
