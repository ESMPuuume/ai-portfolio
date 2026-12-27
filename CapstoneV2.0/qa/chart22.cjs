'use strict';
const {launch,assert,fs}=require('./base.cjs');
const PH=require('../studio/core/phonetics.js'),bank=require('../studio/library/selected.json');
(async()=>{
 const lab=await launch({size:[1366,768]});
 const {click:c,open,run,p,end,wait,shot}=lab;
 try{
  await open();await c('door:0');await c('doorStart');await c('phTab:chart');
  const log=[];
  for(const [width,height] of [[1366,768],[780,492],[1092,573],[1080,660],[1520,880]]){
   await p.setViewportSize({width,height});await wait(120);
   if(width===780){await c('language');await c('theme');await run('settings');await run('toggle:large');await run('close')}
   if(width===1080){await c('language');await c('theme')}
   const full=width===780||width===1366;
   const facts=await p.evaluate(({items,full})=>{
    const result={entries:0,pages:0,samples:[],issues:[]};
    const available=new Set();
    const check=(a,origin)=>{
     if(!a)return result.issues.push([origin,'Missing']);
     const x=a.scrollWidth-a.clientWidth,y=a.scrollHeight-a.clientHeight;
     if(x>2||y>2)result.issues.push([origin,a.className,x,y]);
    };
    const hit=(q,sel=document)=>{const target=sel.querySelector('[data-do="'+q+'"]');if(!target)throw Error('No control '+q);target.click()};
    for(const [group,code] of items){
     if(!full&&!['sh','zh','u','ü','iang','eng','an','ang','uang','ing','y','w'].includes(code))continue;
     const tag=group+'-'+code;hit('phGroup:'+group);hit('phChoose:'+group+':'+code);result.entries++;
     const v=document.querySelector('.phAlternates');
     if(v){check(v,tag);for(const b of v.querySelectorAll('button'))check(b,tag)}
     const hero=document.querySelector('[data-do^="phSample:"]');
     if(hero)available.add(hero.dataset.do.split(':')[1]);
     if(!document.querySelector('[data-do="phBank"]')){
      if(v)for(const e of v.querySelectorAll('button'))available.add(e.dataset.do.split(':')[1]);
      continue
     }
     hit('phBank');const panel=document.getElementById('panel');
     let total=1;const ex=panel.querySelector('.phTonePages span');if(ex)total=Number(ex.innerText.split('/')[1]);
     const visit=new Set();
     const collect=()=>{
      check(panel,tag);check(document.getElementById('modalBody'),tag);check(panel.querySelector('.toneTable'),tag);
      const count=panel.querySelectorAll('.toneRow:not(.toneHead)').length;
      if(!count)result.issues.push([tag,'no rows']);
      for(const button of panel.querySelectorAll('button[data-do^="phItem:"]')){
        check(button,tag);const id=button.dataset.do.split(':')[1],slot=[...button.parentNode.parentNode.children].indexOf(button.parentNode)+1;
        if(!id.endsWith(String(slot))||visit.has(id))result.issues.push([tag,id,'wrong slot/duplicate']);
        available.add(id);visit.add(id)
      }
      result.pages++
     };
     const page=Number(ex?.innerText.split('/')[0]||1)-1;
     for(let i=page;i>0;i--)hit('phPage:'+(i-1),panel);
     for(let i=0;i<total;i++){if(i)hit('phPage:'+i,panel);collect()}
     result.samples.push([group,code,visit.size]);
     hit('close',panel)
    }
    result.sounds=[...available].filter(t=>!t.startsWith('phrase'));
    return result
   },{items:PH.all,full});
   const index=PH.index(bank);for(const [g,t,n] of facts.samples)assert.equal(index.family(g,t).length,n,g+'/'+t);
   if(full)assert.deepEqual(Object.keys(bank).filter(k=>!facts.sounds.includes(k)),[]);
   console.log(width,height,'chart',facts.entries,'pages',facts.pages,'sounds',facts.sounds.length,'overflow',facts.issues.length,JSON.stringify(facts.issues.slice(0,2)));
   log.push({width,height,...facts,samples:facts.samples.length,sounds:facts.sounds.length});
   if(width===780){await c('phGroup:i');await c('phChoose:i:zh');await c('phBank');await shot('matrix-small');await c('close')}
  }
  fs.writeFileSync('checks/matrix.json',JSON.stringify(log));
  assert(log.every(r=>r.issues.length===0),'Review matrix.json');
  await end()
 }finally{await lab.browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,730));process.exitCode=1})
