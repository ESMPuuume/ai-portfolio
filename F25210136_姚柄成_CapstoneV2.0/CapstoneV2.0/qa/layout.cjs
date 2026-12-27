'use strict';
const {launch,assert,fs}=require('./base.cjs');
(async()=>{
 const {browser,p,wait,click,shot,run,open,fill,end}=await launch({size:[1366,740]});
 const rows=[],snaps=new Set(['welcome','home','book','voice','first','course','exam','talk','dict','quiz','gallery','translate','paper','write','chart','jade','poem','read','river','train','preview','chat','review','vocab','settings','vocal','lens','basic','notes','order','notice']);
 try{
 await open();
 const measure=async (name,W,mode)=>{
  await wait(43);
  const v=await p.evaluate(()=>{
    let all=[...document.querySelectorAll('#app *,#panel[open] *')].filter(x=>x instanceof HTMLElement&&x.clientWidth>5&&x.clientHeight>5);
    const over=all.filter(x=>{
     const c=getComputedStyle(x);
     if(x.matches('.grave, textarea, input, .zip, .mapTile,select,.tabInk,.craneStamp,.rail,.zyScene,.dayPane,.art,.lamp,.markery,.hintCard,.zyThumb,.pairs21,mark,.coverLeaf,.grain,option,#notice,.tinyWord,.cap,.bMini,.zyHero,.heroNote'))return false;
     if(c.textOverflow==='ellipsis'||c.overflowX==='auto'||c.overflowX==='scroll'||!x.innerText?.trim())return false;
     return x.scrollWidth>x.clientWidth+5
    }).map(x=>[String(x.id||x.className||x.tagName).slice(0,34),x.scrollWidth-x.clientWidth,x.innerText?.trim().replace(/\s+/g,' ').slice(0,15)]).slice(0,9);
    const main=document.querySelector('#main'),menu=document.querySelector('.zyMenu');
    const button=[...document.querySelectorAll('.zyFrame button, .zySide .account, #main .btn:not(.outline), #main .navitem, #main .zyTitle button')].filter(e=>e.getBoundingClientRect().width>1&&!e.closest('dialog, .pracZone, .util,.region, .timeline,.scrollbox, .chatbody,.sheetSelector, .exlist,.aFeed,.articleText,.readerThread, .dailyQueue,.quizReason,.recordPanel,.chatlist')).filter(e=>{const r=e.getBoundingClientRect();return r.top<-2||r.right>innerWidth+3||r.bottom>innerHeight+4}).map(e=>[e.innerText||e.className,Math.round(e.getBoundingClientRect().bottom-innerHeight)]).slice(0,5);
    return {nav:menu?menu.scrollHeight-menu.clientHeight:0,y:main?main.scrollHeight-main.clientHeight:0,over,button}
  });
  rows.push({name,W,mode,...v});if(W===1024&&snaps.has(name)||W===1366&&['home','dict','review','chart','order','chat','notice','talk'].includes(name)||W===1920&&['course','home'].includes(name))await shot('lay'+W+name,45)
 };
 const sizes=[[1024,610,'enlarge'],[1280,687,'normal'],[1366,723,'high'],[1440,865,'normal'],[1920,1040,'normal']];
 let lang=false,large=false,night=false;
 for(const [W,H,mode] of sizes){
  await p.setViewportSize({width:W,height:H});await wait(94);
  const next=W===1024,lg=mode!=='normal',nt=lg;
  if(next!==lang){await run('language');lang=next}if(lg!==large){await run('settings');await run('toggle:large');await run('close');large=lg}if(nt!==night){await run('theme');night=nt}
  for(const [name,key] of Object.entries({
   welcome:'go:welcome',home:'go:home',course:'go:courses',first:'go:first',basic:'go:basic',voice:'go:voice',vocal:'voiceMenu',dict:'go:dict',lens:'go:lens:return',jade:'go:lens:jade',gallery:'go:lens:flower',translate:'go:translate',read:'go:materials',notice:'readNotice',order:'go:order:0',talk:'go:practice:talk',chat:'newChat:cinema',write:'go:practice:write',chart:'go:write',book:'go:noteRoom:book',notes:'go:noteRoom:milk',poem:'go:noteRoom:home',exam:'go:exam',paper:'go:paperSet:q40',preview:'go:paperSet:q30',train:'drill:return',river:'go:river',review:'go:review:history',vocab:'go:review:vocab',settings:'settings'
  })){
    await run(key);
    if(name==='dict'){await fill('lookupText','我得跑得快一点。');await click('dictSearch');await p.waitForSelector('.lexBody')}
    if(name==='book'){await fill('myReply','我没还书。');await click('noteGuide')}
    if(name==='train'){await run('trialPick:1');await run('checkTrial')}
    await measure(name,W,mode);
    if(name==='vocal'||name==='settings')await run('close')
  }
 }
 fs.writeFileSync('checks/layout.json',JSON.stringify(rows,null,1));
 for(const [W]of sizes){let current=rows.filter(x=>x.W===W);let both=n=>current.filter(x=>x[n]?.length);console.log(W,'views',current.length,'menu overflow',Math.max(...current.map(x=>x.nav)),'horizontal',both('over').map(x=>x.name+':'+x.over.map(z=>z[0]).join('/')).join(' '),'past fold',both('button').map(x=>x.name).join(','))}
 assert(rows.length===150&&rows.every(x=>x.nav<=1&&!x.over.length&&!x.button.length),'One or more viewport or button checks failed. Review checks/layout.json');
 await end();console.log("PASS all 150 measured states at five viewport sizes.")
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,1200));process.exitCode=1})
