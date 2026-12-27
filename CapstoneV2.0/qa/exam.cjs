const {launch,assert}=require('./base.cjs');
(async()=>{
 const {p,click:c,shot,open,save,load,el,text,end,wait,run,value,fill}=await launch();
 const pick=(i,a)=>p.locator('#slot'+i).selectOption(a),check=(s,n)=>assert.equal(s,n);
 await open();await c('door:2');await c('doorStart');await shot('four');
 await c('go:paperSet:q40');await c('sealSheet');check(await el('sealSheet').count(),1);
 await pick(0,'A');await pick(1,'E');await pick(2,'B');await shot('paper4',1250);
 assert.equal(await el('coach').count(),0);await c('go:home');await c('resume');check(await value('#slot1'),'E');
 await pick(3,'C');await pick(4,'A');await c('sealSheet');assert.match(await text('#notice'),/同一个词/);await pick(4,'F');await c('sealSheet');await shot('review4');
 assert.match(await text('.markedSheet header'),/3 \/ 5/);
 const a=await save();assert.equal(a.campus.events.filter(x=>x.out==='miss').length,2);assert(a.campus.sheets.q40.elapsed>900);await c('go:paperSet:q41');
 for(let [i,x]of [...'FDA BE'.replace(' ','')].entries())await pick(i,x);
 await c('sealSheet');check((await text('.markedSheet header b')).trim(),'5 / 5');await shot('passed4');await c('go:exam');await c('examLevel:3');await shot('three');
 await c('go:paperSet:q30');await fill('slot0','shan');await c('sealSheet');assert.match(await text('#notice'),/一个汉字/);
 await fill('slot0','山');await fill('slot1','散');await fill('slot2','声');await shot('paper3');
 await fill('slot3','还');await fill('slot4','灯');await c('sealSheet');check((await text('.markedSheet header b')).trim(),'4 / 5');await shot('review3');
 await c('go:paperSet:q31');await c('switchPen');await shot('paper3pen');await c('sealSheet');check((await text('.markedSheet header b')).trim(),'纸笔自查');
 const old=await save();assert.equal(old.campus.events.filter(x=>x.kind==='paper'&&x.out==='look').length,5);
 await load(old);await c('resume');check((await text('.markedSheet header b')).trim(),'纸笔自查');
 await c('resetSheet');await c('sheetResetOK');
 for(const [i,v] of [...'风借三轻还'].entries())await fill('slot'+i,v);
 await c('sealSheet');const rr=await save();assert(rr.campus.sheets.q31.tags.every(t=>t==='repeat'));
 await end();console.log('PASS all four HSK sets: incomplete, duplicate, resume, timer, 3/5, 5/5, 4/5, paper-only no grade, repeat evidence, archive import.')
})().catch(e=>{console.error(e.stack?.slice(0,900));process.exit(1)})
