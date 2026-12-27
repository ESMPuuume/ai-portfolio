'use strict';
const {launch,assert}=require('./base.cjs');
const read=require('../studio/core/archive.js');
(async()=>{
 const {p,click:c,run,wait,save,load,shot,el,open,end,browser}=await launch({size:[1280,720]});
 const f=p.frameLocator('#qcFrame');
 let where='boot';
 async function play(){return p.locator('#qcFrame').elementHandle().then(x=>x.contentFrame())}
 async function act(line){for(const k of line.split(' ')){where=k;await c(k,50,f)}}
 const validate=p=>read(JSON.stringify(p));
 const breakCheck=(prof,fn)=>{const bad=structuredClone(prof);fn(bad.campus.game);assert.throws(()=>validate(bad))};
 try{
  await open();await c('door:0');await c('doorStart');await c('go:games');await act('echoMenu e:4');
  const child=await play();const target=async(k)=>'stone:'+await child.evaluate(x=>S.echo.q.nodes.indexOf(x),k);
  await act(await target('shang1')+' fly');await shot('edgeRiver');await act(await target('shan1')+' fly');await wait(220);await shot('edgeJoy');
  await c('go:river');const h=await save();validate(h);
  assert.equal(h.campus.events.find(x=>x.out==='miss').k,'phonetic');assert.equal(h.campus.game.echo.pos,'shan1');
  assert.equal(h.campus.events.filter(x=>x.kind==='ear'||x.k==='hear').length,0);
  breakCheck(h,g=>g.echo.pos='');breakCheck(h,g=>g.echo.q.nodes.pop());breakCheck(h,g=>g.echo.l=9);
  await load(h);await c('resume');await act('resumeE');
  let scene=await play();assert.equal(await scene.evaluate(()=>S.echo.pos),'shan1');
  await act('echoMenu home shopMenu f:6 bud:0:2 bud:1:0 bud:1:1 bud:2:0');await wait(470);
  await act('deliver');await f.locator('[data-do="close"]:visible').first().waitFor();await shot('edgeRevise');
  await act('close');await wait(100);await c('go:river');
  const shifted=validate(await save());assert.equal(shifted.campus.game.shop.changed,true);assert.equal(shifted.campus.game.shop.revision,null);
  breakCheck(shifted,g=>g.shop.active=7);breakCheck(shifted,g=>g.shop.rows[0]='000');
  await load(shifted);await c('resume');await act('resumeF');scene=await play();
  assert.equal(await scene.evaluate(()=>S.shop.orders[0].text),shifted.campus.game.shop.orders[0].text);
  await act('shopMenu counter stemTake:R stemTake:R stemTake:R stemTake:R stemTake:W stemGo');await c('go:river');
  const short=validate(await save());assert.equal(short.campus.events.at(-1).k,'difference');
  breakCheck(short,g=>g.counter.idx=4);breakCheck(short,g=>g.counter.row='YYYYY');
  await c('go:games');await act('storyMenu style:0 beginS dismiss taskGuide accept goPlace:book');
  await el('borrowWrong',f).waitFor();await act('borrowWrong borrowRight');await c('go:river');
  const real=validate(await save());assert.deepEqual(real.campus.events.filter(x=>x.k==='borrow').map(x=>x.a),['我去找阿宁拿。','我帮你还给她。']);
  assert(!real.campus.events.some(x=>x.out==='solo'));
  breakCheck(real,g=>g.story.tiles=[0,0,1,2,3,4]);breakCheck(real,g=>g.story.shot={x:-4,y:0,z:2});
  const invalid=structuredClone(real);invalid.campus.game.levels.shop[99]=200;
  await p.locator('#loadProfile').setInputFiles({name:'damaged.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
  await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('无法读取'));
  assert.equal(await el('importNow').count(),0);assert.deepEqual((await save()).campus.game,real.campus.game);
  console.log('PASS echo miss + move + import, no false listening record. Revised flower order, difference, continued order and exact novice answers. Corrupted exports rejected, valid study progress retained.');
  await end()
 }catch(e){console.log(where);await shot('edgeFailed');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,730));process.exitCode=1})
