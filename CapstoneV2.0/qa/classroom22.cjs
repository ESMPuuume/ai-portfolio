'use strict';
// Complete each real listening item. A synthetic learner, browser and media element are both silenced.
const {launch,assert}=require('./base.cjs');
(async()=>{
 const first=await launch({size:[1280,720],extra:p=>p.addInitScript(()=>{
  window.audioCounter=0;const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){this.muted=true;this.volume=0;window.audioCounter++;return play.call(this)}
 })});
 const {p,click:c,run,shot,text,fill,el,wait,save}=first;
 try{
 await first.open();await c('door:0');await c('doorStart');
 const ph=require('../studio/core/phonetics.js');
 await c('phTab:chart');
 let group;
 for(const [cat,item,id] of ph.all){
  if(group!==cat){await c('phGroup:'+cat);group=cat}
  await c('phChoose:'+cat+':'+item);assert.equal(await el('phSample:'+id).count(),1,item);assert(!/NaN|undefined/.test(await text('.phViewer')));
 }
 assert.equal(await p.evaluate(()=>window.audioCounter),0);
 await c('phGroup:i');await c('phChoose:i:sh');await c('phCompare:shan1:san1');
 await c('phDiagram');assert.match(await text('.speechCol[data-sound="san1"]'),/舌尖靠前/);assert.match(await text('.speechCol[data-sound="shan1"]'),/抬起/);
 await c('both');await c('unmute');assert.equal(await p.evaluate(()=>window.audioCounter),0);
 await c('phTab:lessons');
 let n=0,m=0;
 const questions=[[0,1],[1,1],[0,1,2],[0],[1,0],[0,0],[1,1]];
 const replies=['我叫小安。','七八','四块。','我们去爬山。','我想买本书。','我要一碗汤。','我明天去还书。'];
 const errors={3:'我们去爬三。',4:'我想卖本书。',5:'我要一碗摊。'};
 const noLeak='学习者昵称仅作临时测试';
 for(let i=0;i<7;i++){
   await c('phLibrary');await c('phL:'+i);await c('phContext:'+i);
   for(const [j,key] of questions[i].entries()){
    assert.equal(await p.locator('.lessonPlay article').count(),0);
    assert.equal(await el('phPick:'+key).count(),0);
    await c('phSpoken');await el('phPick:'+key).waitFor({timeout:9500});
    await c('phPick:'+key);await c('phGrade');
    assert.equal(await p.locator('.phContextOpts .pass').count(),1);
    assert.equal(await p.locator('.phContextOpts .miss').count(),0);
    assert(await text('.lessonPlay article'));n++;
    if(j+1<questions[i].length)await c('phAgain');
   }
   await c('phSpeak');
   if(errors[i]){
    await fill('phReply',errors[i]);await c('phModel');assert(await text('.phReplyOut p'));
    await shot('wrongReply'+i,35);
   }
   await fill('phReply',i===0?'我叫'+noLeak+'。':replies[i]);assert.equal(await p.locator('.phReplyOut').count(),0);await c('phModel');m++;
   if(errors[i]){assert.match(await text('.phReplyOut'),/改对了/);await shot('fixedReply'+i)}
   if(i===3){await c('phReplyNext');await fill('phReply','山个人。');await c('phModel');assert.match(await text('.phReplyOut'),/数字/);await fill('phReply','三个人。');await c('phModel');assert.match(await text('.phReplyOut'),/改对了/);m++}
   await c('phReplyNext');
 }
 const prof=await save();assert(!JSON.stringify(prof).includes(noLeak));
 assert.equal(prof.campus.events.filter(e=>e.q.startsWith('context.')).length,14);
 assert.equal(prof.campus.events.filter(e=>e.q.startsWith('phword.')&&e.out==='fix').length,4);
 assert.equal(await p.evaluate(()=>window.audioCounter),14);
 await run('go:voice:v2');
 // For a reproducible error in a randomized quiz, identify the played option in this test only.
 const bank=require('../studio/library/selected.json');
 await p.evaluate(()=>{
  const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.lastPlay=this.src;return play.call(this)}
 });
 await c('soundTest');await c('listenOnly');await el('listenPick:0').waitFor();
 const mai3=require('fs').readFileSync('studio/library/sound/mai3.mp3').toString('base64').slice(-600);
 const target=await p.evaluate(end=>window.lastPlay.endsWith(end),mai3)?'mai3':'mai4';
 const firstLabel=await text('[data-do="listenPick:0"]');
 const bad=firstLabel.includes(bank[target][0])?1:0;
 await c('listenPick:'+bad);await c('listenSubmit');assert.equal(await p.locator('.trialButton.miss').count(),1);
 await run('drill:hear');assert.match(await text('.blindAsk'),new RegExp(bank[target][1]));assert(!/mǎi|mài/.test(await text('.blindEar')));
 await c('retryPlay:0');await p.locator('.playRecall.done').waitFor();assert(!await el('listenPick:0').count());await c('retryPlay:1');
 await el('listenPick:0').waitFor();
 const second=await p.evaluate(end=>window.lastPlay.endsWith(end),mai3)?'mai3':'mai4';
 await shot('hearAgain');await c('listenPick:'+(target===second?1:0));await c('listenSubmit');
 const checked=await save();assert.equal(checked.campus.events.at(-1).out,'fix');
 console.log('PASS: 85 chart entries, 7 lessons / '+n+' blind listening questions / '+m+' written replies; 4 known errors and corrections; mistyped text cleared, name excluded, missed recording retried with both clips required. Device sound disabled.');
 await first.end()
 }finally{await first.browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1})
