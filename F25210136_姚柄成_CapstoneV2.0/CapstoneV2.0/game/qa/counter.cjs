const {launch}=require('./base.cjs'),assert=require('node:assert/strict');
(async()=>{
const {browser,p,go,shot,click:c,issues,network}=await launch({context:{reducedMotion:'reduce'}});
const ss=n=>shot(n,150);
const act=async line=>{for(const k of line.split(' '))await c(k)};
try{
 await go();await act('shopMenu counter');await ss('five');await act('stemTake:R stemTake:R stemTake:R stemTake:R stemTake:W stemGo');
 await ss('offby');assert.match(await p.locator('.counter-reply').innerText(),/三枝/);
 await act('stemDrop:1 stemTake:W stemGo');await ss('reverse');
 await act('stemTake:R stemTake:W stemTake:R stemTake:W stemTake:R stemGo');
 await act('stemTake:W stemTake:R stemTake:W stemTake:R stemTake:W stemGo stemAsk');await ss('ask');await act('stemQuestion:1 stemQuestion:0 stemDrop:0 stemTake:R stemGo');await ss('wrap');
 assert.equal(await p.evaluate(()=>S.counter.done),true);
 await act('shopMenu home echoMenu e:4');let x=await p.evaluate(()=>S.echo.q.nodes.indexOf('shang1'));await act('stone:'+x+' fly');await ss('pathbad');await act('stone:'+await p.evaluate(()=>S.echo.q.nodes.indexOf('shan1')));await ss('pathok');
 await act('echoMenu home shopMenu f:6');await ss('shop7');
 await act('bud:0:2 bud:1:0 bud:1:1 bud:2:0');await p.waitForTimeout(430);await act('deliver');await ss('call7');await act('close shopMenu home');
 await act('storyMenu beginS dismiss taskGuide');await p.waitForSelector('[data-do="askWhy"]');await act('askWhy');await ss('rain');
 await act('accept goPlace:book');await p.waitForSelector('[data-do="borrowRight"]');
 await ss('borrow');await act('borrowWrong');await ss('badbook');await act('borrowRight');await ss('thanks');await act('goPlace:mail');await p.waitForSelector('[data-do="goPlace:stop"]');await act('goPlace:stop');
 await p.waitForSelector('[data-do=meet]');await act('bus:2 time:5 time:5 time:5');await ss('train');
 await act('meet albumTask');await ss('album');let tiles=await p.evaluate(()=>S.story.tiles.slice());
 for(let i=0;i<6;i++){let j=tiles.indexOf(i);if(j===i)continue;await act('tile:'+i+' tile:'+j);[tiles[j],tiles[i]]=[tiles[i],tiles[j]]}
 await act('sealPhotos goPlace:shop');await p.waitForSelector('[data-do=packS]');await act('packS giftBud:Y giftBud:W giftBud:Y packGift cardTask reply:2');await ss('letter');
 await p.evaluate(()=>{S.style=2;freshStory();S.story.met=true;interact('book')});await ss('hardbook');await act('watchStore borrowRight');
 await p.evaluate(()=>{S.story.letter=true;timetable()});await ss('hardtrain');
 const cases=await p.evaluate(()=>[0,1,2].flatMap(level=>Array.from({length:12},(_,journey)=>timetableCase({level,journey}))));
 for(const t of cases){assert([0,2,4].includes(t.row));assert.equal(t.meet,[1030,0,1060,0,1090][t.row]+t.late-t.delta);assert(t.meet%5===0);assert(t.meet>=1000&&t.meet<=1110);assert.equal(t.l!==0,Math.abs(t.row-t.from)===2)}
 assert.deepEqual(issues,[]);assert.deepEqual(network,[]);console.log('PASS five-stem orders, echo, shop, gamebook, album, 36 timetable cases');
}catch(e){console.log(e.message,e.stack.slice(0,370));await ss('failed');process.exitCode=1}finally{await browser.close()}
})()