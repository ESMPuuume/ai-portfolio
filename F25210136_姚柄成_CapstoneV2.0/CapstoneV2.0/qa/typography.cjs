'use strict';
// Read actual glyph and control rectangles. Scrollable lists are allowed; a cropped glyph in a fixed box is not.
const {launch,assert,fs}=require('./base.cjs');
function inspect(){
 const root=document.querySelector('dialog[open]')||document.querySelector('#app'),problems=[],decoration=/^(?:SCRIPT|STYLE|SVG|OPTION|TEXTAREA|SELECT|MARK)$/;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),style=new Map,dim=new Map;
 const css=el=>{if(!style.has(el))style.set(el,getComputedStyle(el));return style.get(el)};
 const rect=el=>{if(!dim.has(el))dim.set(el,el.getBoundingClientRect());return dim.get(el)};
 const name=el=>el?.getAttribute('data-do')||el?.id||(el?.className?.toString()||'').trim().split(' ').slice(0,2).join('.')||el?.tagName;
 const report=(message,node,el,px)=>{problems.push([message,name(node.parentElement),name(el),Math.ceil(px),node.textContent.trim().slice(0,25)])};
 let count=0;
 for(let n=walker.nextNode();n;n=walker.nextNode()){
  if(!n.nodeValue.trim())continue;
  const el=n.parentElement;
  if(!el||!(el instanceof HTMLElement)||el.closest('svg,textarea,select,.srOnly,.sr-only,.microbar,kbd,script,style,option,[aria-hidden=true]')||decoration.test(el.tagName)||css(el).visibility==='hidden'||css(el).opacity==='0')continue;
  const range=document.createRange();range.selectNodeContents(n);
  for(const t of range.getClientRects()){
   if(!t.width||!t.height)continue;count++;
   let p=el;
   while(p&&p!==root&&p.tagName!=='BODY'){
    const s=css(p),b=rect(p);
    if(!b.width||!b.height||s.display==='contents'||p.matches('.zyThumb,.navCount,.letterGrid .storyExcerpt[hidden]')){p=p.parentElement;continue}
    const ctl=p.matches('button,label[for],.level-tile,.pill,.filebar,.speaker-name,.trialButton,.composer,.hzChoice,.phSay,.opt,.zyTitle,.levelRow button,.pill,.noteReply');
    if(/auto|scroll/.test(s.overflowX)||/auto|scroll/.test(s.overflowY)){
      if(s.overflowX==='auto'&&p.scrollWidth>p.clientWidth+2||s.overflowY==='auto'&&p.scrollHeight>p.clientHeight+2)break;
    }
    if(s.textOverflow==='ellipsis')break;
    const dx=Math.max(b.left-t.left,t.right-b.right),dy=Math.max(b.top-t.top,t.bottom-b.bottom);
    if((ctl||/hidden|clip/.test(s.overflowX))&&dx>2.4){
      report('horizontal',n,p,dx);break
    }
    if((ctl||/hidden|clip/.test(s.overflowY))&&dy>3.4){
      report('vertical',n,p,dy);break
    }
    if(s.position==='fixed')break;
    p=p.parentElement
   }
  }
 }
 const ctl=[...root.querySelectorAll('button:not([hidden]),.phFocus,.btn,.lessonLine,.hzEx, .answerFrame,.readBox, .compose, .phGroup,.phViewer,.assignment,.trialButton,.navitem,.sheetQuestion,textarea,input,.filebar')].filter(el=>el.clientWidth&&el.clientHeight&&css(el).visibility!=='hidden');
 for(const el of ctl){
  const t=rect(el),s=css(el);
  if(!el.innerText?.trim()&&el.tagName!=='TEXTAREA'&&el.tagName!=='INPUT')continue;
  if(el.closest('details:not([open])')&&el.tagName!=='SUMMARY')continue;
  if(s.textOverflow!=='ellipsis'&&s.overflowX!=='auto'&&el.scrollWidth>el.clientWidth+4)problems.push(['wide',name(el),name(el.parentElement),el.scrollWidth-el.clientWidth,(el.innerText||'').trim().slice(0,22)]);
  if(s.textOverflow!=='ellipsis'&&s.overflowY!=='auto'&&el.scrollHeight>el.clientHeight+4&&!el.matches('input,textarea'))problems.push(['tall',name(el),name(el.parentElement),el.scrollHeight-el.clientHeight,(el.innerText||'').trim().slice(0,22)]);
  if(t.left< -2||t.right>innerWidth+2){
   const scroll=el.closest('.phAlternates,.phAllPairs,.workpages,.exmenu,.horizontal,.topMenu,.levelRow,.docTabs,.timeline');
   if(!scroll||scroll.scrollWidth<=scroll.clientWidth)problems.push(['viewport',name(el),name(el.parentElement),Math.round(Math.max(-t.left,t.right-innerWidth)),el.innerText.slice(0,16)])
  }
 }
 const menu=document.querySelector('.zySide');const main=document.querySelector('#main');
 return {count,controls:ctl.length,problems,rail:document.querySelectorAll('aside.toolshelf,.toolshelf').length,spill:main?main.scrollWidth-main.clientWidth:0,nav:menu?menu.scrollWidth-menu.clientWidth:0}
}
module.exports={inspect};
if(require.main===module)(async()=>{
 const {open,p,run,browser,shot,wait,fill,click,end}=await launch({size:[1366,728],out:'checks/frame'});
 const modes=[[780,492,'en','large'],[912,540,'zh','large'],[1024,616,'en','large'],[1092,573,'zh','default'],[1280,664,'zh','large'],[1366,724,'zh','default'],[1536,801,'en','default'],[1920,980,'zh','large']];
 if(process.argv[2]==='school')modes.splice(0,modes.length,...[
   [1024,768,'zh','default'],[1024,696,'zh','large'],[1024,638,'en','large'],
   [1000,702,'zh','default'],[960,672,'zh','large'],[800,521,'en','large'],
   [819,552,'zh','large'],[683,449,'zh','default'],[1152,810,'zh','default'],
   [1280,960,'en','large'],[1600,900,'zh','default'],[2560,1440,'zh','large']]);
 const list={
  welcome:'go:welcome',desk:'go:home',course:'go:courses',first:'go:first',basic:'go:basic',voice:'go:voice:l0',lesson:'phL:3',lessonTest:'phRead:3',lessonPick:'phPick:0',lessonOut:'phGrade',reply:'phSpeak',replyCheck:'phModel',firstRead:'phRead:0',questionWords:'phRead:1',libraryTask:'phRead:6',chart:'phTab:chart',finals:'phGroup:f',tones:'phGroup:t',connected:'phChoose:t:yiben',whole:'phGroup:w',tonePair:'soundUnit:2',graph:'acoustic',menu:'phTab:pairs',letterPair:'soundUnit:0',ear:'soundTest',library:'go:dict',flower:'go:lens:flower',returnBook:'go:lens:book',jade:'go:lens:jade',pronunciation:'go:lens:return',translate:'go:translate',reading:'go:materials',notice:'readNotice',order:'go:order:0',talk:'go:practice:talk',chat:'newChat:cinema',write:'go:practice:write',poemWrite:'go:noteRoom:home',data:'go:write',book:'go:noteRoom:book',milk:'go:noteRoom:milk',home:'go:noteRoom:home',exam:'go:exam',paper:'go:paperSet:q40',paper2:'go:paperSet:q30',train:'drill:return',river:'go:river',history:'go:review:history',vocab:'go:review:vocab',settings:'settings'
 };
 const report=[];let en=false,large=false,night=false;
 fs.mkdirSync("checks",{recursive:true});
 const mode=process.argv[2]||'full';
 try{
  await open();await p.mouse.move(1,1);
  for(const [w,h,lang,font]of modes){
   if(mode==='quick'&&![780,1024,1366].includes(w))continue;
   await p.setViewportSize({width:w,height:h});await wait(60);
   if((lang==='en')!==en){await run('language');en=!en}
   if((font==='large')!==large){await run('settings');await run('toggle:large');await run('close');large=!large}
   if(night!==(lang==='en')){await run('theme');night=!night}
   for(const [name,action]of Object.entries(list)){
    if(name==='replyCheck')await fill('phReply','我们去爬三。');
    await run(action);await wait(45);
    if(name==='poemWrite')assert.equal(await p.locator('aside .navitem.on').getAttribute('data-do'),'go:practice:write');
    if(name==='replyCheck')assert.equal(await p.locator('.phReplyOut').count(),1);
    if(name==='library'){await fill('lookupText','我会游泳，明天会下雨。');await click('dictSearch');await p.waitForSelector('.lexBody')}
    if(name==='book'){await fill('myReply','我没还书。');await run('noteGuide')}
    if(name==='chat'){await fill('chatInput','我周五有课，周六也没空。');await run('chatSend')}
    const v=await p.evaluate(inspect);
    report.push({w,h,lang,font,name,...v});
    if(v.problems.length&&w<=1024||[780,1366].includes(w)&&['first','chart','lessonOut','home','reply','finals','order','chat','basic','exam','graph','data','river'].includes(name))await shot(w+'-'+h+'-'+name,32);
    if(name==='settings')await run('close')
   }
   fs.writeFileSync(mode==='school'?'checks/boxes-school.json':'checks/boxes.json',JSON.stringify(report));
   const r=report.filter(x=>x.w===w&&x.h===h);
   console.log(w,r.length,'states',r.reduce((a,t)=>a+t.problems.length,0),'flags',r.filter(q=>q.problems.length).map(t=>t.name).join(' '))
  }
  await end();
  assert(report.every(x=>x.rail===0&&x.count>3&&x.spill<=2&&x.nav<=2),'Body overflow or nested menu');
  assert(report.every(x=>!x.problems.length),'Review flagged states in checks/boxes.json')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
