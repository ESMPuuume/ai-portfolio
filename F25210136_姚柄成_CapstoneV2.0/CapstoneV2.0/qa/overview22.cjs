'use strict';
// Record only the real learner window. The only transient DOM for recording is a pointer marker.
const {launch,assert,fs}=require('./base.cjs');
const dir=process.argv[2]||'checks/overview22',dry=process.argv.includes('--rehearsal');
const cursor=()=>{
  let dot,arrow;
  const hide=()=>{if(dot)dot.style.display='none'};
  document.addEventListener('pointermove',e=>{
    if(!dot){
     dot=document.createElement('div');dot.setAttribute('aria-hidden','true');
     dot.style.cssText='position:fixed;width:0;height:0;top:0;left:0;display:none;pointer-events:none;z-index:2147483333;filter:drop-shadow(1px 1px 0 white) drop-shadow(-1px -1px 0 white) drop-shadow(0 2px 3px #15332c33)';
     arrow=document.createElement('div');
     arrow.style.cssText='position:absolute;top:0;left:0;width:18px;height:23px;background:#142849;clip-path:polygon(0 0,97% 62%,53% 65%,33% 100%)';dot.append(arrow)
    }
    if(e.target.tagName==='IFRAME')return hide();
    const top=document.querySelector('dialog[open]')||document.body;
    if(dot.parentNode!==top)top.append(dot);
    Object.assign(dot.style,{display:'block',left:e.clientX+'px',top:e.clientY+'px'});
  },true);
  window.addEventListener('blur',hide);
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget||e.relatedTarget.tagName==='IFRAME')hide()},true);
  document.addEventListener('pointerdown',e=>{
    if(!dot)return;arrow.style.transform='scale(.74)';
    let c=document.createElement('div');c.style.cssText='position:absolute;pointer-events:none;box-sizing:border-box;left:-18px;top:-18px;width:36px;height:36px;border:3px solid #ec9638;border-radius:50%';dot.append(c);
    c.animate([{transform:'scale(.68)',opacity:1},{transform:'scale(1.5)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>c.remove();
  },true);
  document.addEventListener('pointerup',()=>{if(arrow)arrow.style.transform='none'},true)
};
(async()=>{
 const {p,browser,open,text,wait:hold,el,end,errors}=await launch({size:[1440,810],motion:'no-preference',proof:false,extra:async p=>{await p.addInitScript(cursor);await p.addInitScript(()=>{
    const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.muted=true;this.volume=0;return play.call(this)}
  })}});
 const wait=ms=>hold(dry?(ms>290?Math.min(550,ms):Math.min(ms,28)):ms>290?Math.round(.88*ms):ms);const frames=[],cues=[],actions=[];let t=0,stage='',context=null,bounds=null;
 const f=p.frameLocator('#qcFrame'),now=()=>Math.round((Date.now()-t))/1000;
 const cue=(section,sub)=>{const start=cues.length?now():0;cues.push([start,section,sub]);console.log(start,section,sub)};
 const aim=async(target,n=8)=>{
   await target.waitFor({state:'visible',timeout:6600});
   await target.scrollIntoViewIfNeeded({timeout:2800});const rect=await target.boundingBox();
   const x=rect.x+rect.width*.51,y=rect.y+rect.height*.5;
   await p.mouse.move(x,y,{steps:dry?2:n})
 };
 const key=async(k,ms=320,who=p,n=8)=>{
   stage=k;const b=typeof k==='string'?el(k,who):k;
   await aim(b,n);await wait(65);await b.click({delay:62,timeout:5200});
   actions.push([now(),typeof k==='string'?k:'input']);if(ms)await wait(ms)
 };
 const g=async(k,ms=340,n=8)=>{
    stage=k;
    if(!context||context.isDetached()){
     await p.locator('#qcFrame').waitFor();context=await frame();bounds=await p.locator('#qcFrame').boundingBox();
    }
    const b=bounds;
    const target=await context.waitForFunction(k=>{
      const a=[...document.querySelectorAll('[data-do="'+k+'"]')].filter(a=>a.offsetWidth>4&&!a.disabled);
      for(const x of a.reverse()){
       const {x:l,y:t,width:w,height:h}=x.getBoundingClientRect();const left=l+w*.5,top=t+h*.5;
       if(x.contains(document.elementFromPoint(left,top)))return [left,top]
      }
    },k,{timeout:5500,polling:60});
    const [x,y]=await target.jsonValue();await target.dispose();
    await p.mouse.move(x+b.x,y+b.y,{steps:dry?2:n});await wait(72);await p.mouse.down();await wait(66);await p.mouse.up();
    actions.push([now(),k]);await wait(ms)
 };
 const type=async(txt,delay=100)=>{for(const k of [...txt]){await p.keyboard.insertText(k);await wait(delay)}};
 const frame=()=>p.locator('#qcFrame').elementHandle().then(el=>el.contentFrame());
 const media=async()=>{const cd=await p.context().newCDPSession(p);
   cd.on('Page.screencastFrame',({data,metadata,sessionId})=>{
     cd.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
     if(dry)return;const name='f'+String(frames.length).padStart(6,'0')+'.jpg';
     fs.writeFileSync(dir+'/'+name,Buffer.from(data,'base64'));frames.push(name+' '+metadata.timestamp)
   });
   return cd
 };
 try{
  fs.mkdirSync(dir,{recursive:true});
  await open();const cd=await media();await p.mouse.move(776,616);
  t=Date.now();await cd.send('Page.startScreencast',{format:'jpeg',quality:94,maxWidth:1440,maxHeight:810,everyNthFrame:1});
  const keep=async id=>{await p.screenshot({path:dir+'/'+id+'.png',animations:'allow'})};
  cue('拼音课','初学中文，我从第一课「认识同学」开始。');
  await wait(950);await key('door:0',540);await key('doorStart',1750);await keep('01-book');
  cue('拼音表','我总分不清“三”和“山”，今天专门练这两个音。');
  await key('phTab:chart',750);await key('phGroup:f',1810);await keep('02-finals');
  await key('phGroup:i',405);await key('phChoose:i:sh',810);await keep('03-sh');
  cue('全部例音','找 sh 开头的音。第一声这一列有我要的“山”。');
  await key('phBank',1750);await keep('03-table');await key(p.locator('#panel [data-do="phItem:shan1"]'),630);
  cue('易混音','sān 和 shān，只有开头的声母不同。');
  await key('phCompare:shan1:san1',1420);await key('phDiagram',2060);await keep('04-tongue');
  cue('录音曲线','两条曲线来自单字录音。这里可以放慢速度听。');
  await key('acoustic',1340);await key('slower',900);await keep('05-pitch');await key('slower',560);
  cue('听句子','练习时先听录音，答完才看到原句。这段录屏已静音。');
  await key('phContext:3',1030);await key('phSpoken',1330);await key('unmute',530);
  await key('phSpoken',580);await el('phPick:0').waitFor({timeout:9200});await keep('06-question');
  cue('听句子','“三个人”是人数，“爬山”是他们周六要做的事。');
  await key('phPick:0',590);await key('phGrade',1940);await keep('07-check');
  assert.equal(await p.locator('.phContextOpts .pass').count(),1);
  cue('我的回答','换我来回答。我把“爬山”的“山”写成了“三”。');
  await key('phSpeak',840);await key(p.locator('#phReply'),190);await type('我们去爬三。',165);
  await key('phModel',2100);await keep('08-before');
  cue('修改句子','“山”读 shān。我把“三”改成“山”，再看反馈。');
  await key(p.locator('#phReply'),170);await p.keyboard.press('End');await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Backspace');await wait(310);await type('山',355);await key('phModel',1730);
  assert.match(await text('.phReplyOut'),/改对了/);await keep('09-after');
  cue('第二句','“你们几个人去？”这次问人数，要用“三”。');
  await key('phReplyNext',660);await key(p.locator('#phReply'),160);await type('三个人。',156);await key('phModel',1180);
  await key('sound',420);if(await el('mute').count())await key('mute',300);
  cue('看图认词','换一组早餐练习。从“茶”这个词，学到“一杯茶”。');
  await key('go:exam',380);await key('examLevel:1',560);if(!await el('go:first').count())await key('examSection:read',450);
  await key('go:first',1310);await keep('10-match');await key('pickPhoto:1',595);await key('checkPhoto',1540);await keep('11-cup');
  cue('对话','我周五有课，得跟小林商量换一天看电影。');
  if(!await el('go:practice:talk').count())await key('toolsMore',750);await key('go:practice:talk',1230);await keep('12-talk');
  await key('newChat:cinema',1000);await key(p.locator('#chatInput'),170);
  await type('周五我有课，要不周六晚上去吧？',124);
  await key('chatSend',1970);await keep('13-chat');assert.match(await text('.completed'),/约好了/);
  cue('写作','读完王维的诗，我也想写一件家乡的小事。');
  await key('go:practice:write',1220);await keep('14-write');await key('go:noteRoom:home',1670);assert.equal(await p.locator('.navitem.on').getAttribute('data-do'),'go:practice:write');await keep('15-home');
  cue('游戏室','再去晴川街，把刚练过的拼音用在游戏里。');
  await key('go:games',1360);await g('echoMenu',1950);await keep('16-echo');
  cue('回声小径','第一关，选出声母不同的音。');
  await g('e:0',2360);await keep('17-start');await g('echoMenu',840);
  cue('进阶航线','第五关有好几条路。每飞一步，只能换一处。');
  await g('e:4',520);if(await el('goE:4',f).count())await g('goE:4',1200);await keep('18-route');
  const across=async(label,ms)=>{
   const pad=f.locator('.pad[aria-label$="　'+label+'"]:visible').first();await pad.waitFor({timeout:5500});
   const op=await pad.getAttribute('data-do');await g(op,440,8);await g('fly',ms,8);
  };
  await across('shān',1200);
  cue('进阶航线','到了 shān，换韵母到 shāng，再换声调到 shàng。');
  await across('shāng',1130);await across('shàng',1530);await f.locator('[data-do="echoMenu"]:visible').last().waitFor();
  await g('echoMenu',535);await g('home',545);
  cue('街角花店','三位客人，三张订单。夏姐要两枝黄花，一枝红花也不要。');
  await g('shopMenu',1580);await keep('19-shop');await g('f:3',2660);await keep('20-counter');
  cue('配花','把夏姐的两枝红花，和阿宁的两枝黄花对换。');
  for(const op of ['0:0','1:1','0:1','1:2'])await g('bud:'+op,545,8);
  await g('deliver',1640);await keep('20-sent');assert.match(await f.locator('body').innerText(),/送达/);
  await g('shopMenu',555);await g('home',682);
  cue('第七张合照','简明、标准、挑战。我选标准，自己排一排旧照片。');
  await g('storyMenu',1150);await g('style:0',865);await g('style:2',1220);await g('style:1',960);await keep('21-story');
  cue('晴川街','我刚搬来，花店的夏姐想请我帮个忙。');
  await g('beginS',1800);await g('dismiss',930);await g('taskGuide',1300);await el('askWhy',f).waitFor({timeout:9000});await wait(2150);await keep('22-xia');
  cue('花店门口','夏姐说，有一年阿宁没考上。拍照那天，她却笑了。');
  await g('askWhy',3970);await keep('23-xia');await g('accept',2160);await keep('24-xia');
  cue('新的约定','我答应了。阿宁上车前，我们还要一起拍第七张合照。');
  await wait(3180);
  const total=now();await cd.send('Page.stopScreencast');await wait(250);
  for(const [n,x]of Object.entries({'frames.txt':frames.join('\n'),'duration.txt':String(total),'cues.json':JSON.stringify(cues,null,1),'actions.json':JSON.stringify(actions,null,1)}))fs.writeFileSync(dir+'/'+n,x);
  console.log('Completed',total,frames.length,actions.length);await end()
 }catch(e){console.log('FAILED',stage,now());await p.screenshot({path:dir+'/issue.png'}).catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,1200));process.exitCode=1});
