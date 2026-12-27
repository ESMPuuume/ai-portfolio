'use strict';
const {launch,assert,fs}=require('./base.cjs');
(async()=>{
 const l=await launch({size:[1024,704],motion:'no-preference'}),{p,open,click,fill,el,wait,shot,run,end}=l;
 const out=[],ok=key=>{console.log('OK',key);out.push(key)};
 const settled=async()=>{await p.waitForFunction(()=>document.body.dataset.save==='saved'&&!window.needsExitNotice());await wait(65)};
 const again=async()=>{await p.reload();await p.waitForSelector('html[data-loaded=yes]');await p.waitForSelector('#launch',{state:'detached'})};
 try{
  await open();await shot('local-welcome',480);await click('setupProfile',260);await shot('local-signin');await click('close');
  await click('doorStart',470);await fill('myReply','未保存的访客例句。');await wait(620);
  assert.equal(await p.evaluate(()=>localStorage.length),0);ok('Guest mode never persists this answer');
  await run('reset');await click('forget:all',350);await click('setupProfile');
  await fill('nickname','小禾');await click('autosave');await settled();await click('doorStart',275);
  const draft='我还没有还书，明天上午还给你。';
  await fill('myReply',draft);await settled();await shot('local-writing');
  await click('account',240);await shot('local-account');await click('close');
  await again();await shot('local-home',450);assert((await p.locator('.account').innerText()).includes('小禾'));
  await click('resume',360);assert.equal(await p.inputValue('#myReply'),draft);await shot('local-restored');ok('Opt-in automatic save, reload, restore nickname and unsent text');
  const last='我明天七点就把书还给你。';await fill('myReply',last);
  await again();await click('resume');assert.equal(await p.inputValue('#myReply'),last);ok('Immediate reload flushes last keystroke');
  await click('go:games');const g=p.frameLocator('#qcFrame');await click('shopMenu',300,g);await click('counter',340,g);await click('stemTake:R',160,g);
  await settled();await again();
  const snap=await l.save();assert.equal(snap.campus.game.counter.row,'R');ok('Flower game restored after reload');
  await run('go:voice:l3');await run('phRead:3');await run('phSpeak');
  await fill('phReply','我们去爬山。');await settled();await again();
  await run('go:voice:l3');await run('phRead:3');await run('phSpeak');
  assert.equal(await p.inputValue('#phReply'),'我们去爬山。');ok('Pinyin practice drafts return in their original prompt');
  await click('phModel');await click('phReplyNext');await settled();
  assert(!Object.hasOwn((await l.save()).campus.notes,'draft.ph.3.0'));
  for(const [k,sample] of [[0,'我叫临时练习角色。'],[1,'最后两位是五、九。']]){
   await run('go:voice:l'+k);await run('phRead:'+k);await run('phSpeak');
   await fill('phReply',sample);await wait(600);await settled();
   assert.equal(await p.inputValue('#phReply'),sample);
   assert(!await p.evaluate(s=>JSON.stringify(localStorage).includes(s),sample));
   for(const mode of ['full','min'])assert(!JSON.stringify(await l.save(mode)).includes(sample));
   await again();await run('go:voice:l'+k);await run('phRead:'+k);await run('phSpeak');
   assert.equal(await p.inputValue('#phReply'),'');
  }
  ok('Completed drafts cleared. Pinyin name and phone replies excluded from autosave, both exports and reload');
  await click('account');await click('autosave');await click('forget:keep',250);assert.equal(await p.evaluate(()=>localStorage.length),0);ok('Turning off local saving removes only the saved profile with confirmation');
  await run('reset');await click('forget:all',220);await again();assert(await el('doorStart').count());ok('After clearing, a guest cannot resume the previous profile');
  await p.evaluate(()=>{window.priorWriter=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('storage full','QuotaExceededError')}});
  await click('setupProfile');await click('autosave',360);assert.equal(await p.locator('body').getAttribute('data-save'),'error');assert.equal(await p.evaluate(()=>localStorage.length),0);
  assert.equal(await p.evaluate(()=>window.needsExitNotice()),true);ok('Write failure retained the dirty state, without a false success receipt');
  await p.evaluate(()=>Storage.prototype.setItem=window.priorWriter);await click('account');await click('retryLocal');await settled();await click('close');ok('Successful manual recovery after storage becomes available');
  const key=await p.evaluate(()=>localStorage.key(0));await p.evaluate(k=>localStorage.setItem(k,'other-window'),key);
  await run('doorStart');await fill('myReply','请别覆盖先前的副本。');await wait(630);
  assert.equal(await p.locator('body').getAttribute('data-save'),'blocked');assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'other-window');
  ok('A stale window cannot overwrite the other profile');
  await p.evaluate(k=>localStorage.setItem(k,'{malformed'),key);
  p.on('dialog',dialog=>dialog.accept());await again();await click('doorStart');await fill('myReply','档案加载异常，原文件需要保留。');await wait(540);
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'{malformed');ok('Unreadable data is preserved. The session stays isolated');
  await end();fs.writeFileSync('checks/continuity.json',JSON.stringify({mode:'Edge browser, isolated local file, synthetic learner',passed:out},null,2))
 }finally{await l.browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,700));process.exitCode=1})
