'use strict';
const fs=require('fs'),T=require('../core/teaching.js'),{launch,use}=require('./browser.cjs');
// Offline reindex. The inference worker expects short batches, even on large course libraries.
(async()=>{
 const b=await launch();
 const index={};
 try{
  const p=await use(b,null);
  const work=[...Object.values(T.topics),...Object.values(T.catalog)];
  await p.evaluate(()=>{self.engine=new Worker('/infer.mjs',{type:'module'})});
  for(let i=0;i<work.length;i+=20){
   const group=work.slice(i,i+20);
   const docs=group.map(t=>t.q?[t.text,t.q].join(' '):t.text);
   const vs=await p.evaluate(({docs,i})=>new Promise((yes,no)=>{
    const w=self.engine;
    const timer=setTimeout(()=>no(Error('Local index worker timeout')),40000);
    w.onmessage=e=>{clearTimeout(timer);e.data.result?yes(e.data.result):no(Error(e.data.error))};
    w.onerror=e=>{clearTimeout(timer);no(Error('worker '+e.message))};w.postMessage({id:i+1,type:'index',docs})
   }),{docs,i});
   group.forEach((e,j)=>index[e.id]=vs[j]);console.log(Object.keys(index).length,'/',work.length)
  }
  if(Object.keys(index).length!==work.length||Object.values(index).some(v=>!v||v.length!==512||!v.every(Number.isFinite)))throw Error('Incomplete vector index');
  fs.writeFileSync('data/advice.json',JSON.stringify(index));
  fs.writeFileSync('data/vectors.json',JSON.stringify(require('../data/study.json').cards.map(c=>index[c.id])));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});