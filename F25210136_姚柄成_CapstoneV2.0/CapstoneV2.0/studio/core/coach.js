/* Local learner record. No prediction of examination grades. Objective answers and
   open-ended observations have different event types, even for the same item. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Learner=factory()})(globalThis,function(){
'use strict';
const version='zhiyan.learning.v2',limit=3600000,day=86400000;
const idOK=k=>typeof k==='string'&&/^[A-Za-z][\w.-]{0,94}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
const trim=(s,n=240)=>Array.from(String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,'')).slice(0,n).join('');
function campus(){return {night:false,events:[],retired:[],talks:{},sheets:{},notes:{},starred:[],game:null,heard:{},room:'',first:true}}
function fresh(){return {format:version,campus:campus(),lang:'zh',started:false,name:'',level:'4',intro:'',reduced:false,large:false,allowLM:true,
 events:[],vocab:[],files:[],history:[],notes:[],exams:{},retired:[],drafts:[],convos:[],progress:{},query:'',translation:'',material:'',topic:'',last:null}}
function remember(p,row){
 if(!idOK(row.k)||!idOK(row.q))throw Error('missing evidence key');
 const sample={k:row.k,q:row.q,src:trim(row.src,26),text:trim(row.text,210),a:trim(row.a,150),at:row.at||Date.now(),out:row.out,kind:trim(row.kind||'',24),why:trim(row.why,165),hint:!!row.hint};
 if(!outcomes.has(sample.out))throw Error('unknown learner event');
 const earlier=p.events.at(-1);
 if(earlier&&earlier.q===sample.q&&earlier.out===sample.out&&earlier.a===sample.a&&sample.at-earlier.at<1200)return earlier;
 p.events.push(sample); if(p.events.length>840)p.events.splice(0,p.events.length-840);
 return sample
}
const outcomes=new Set(['look','save','hint','miss','fix','solo','guided','repeat','practice','flag','edit','pass']);
function answer(p,item,ok,opt={}){
 // Repeating a completed prompt or checking a solution is not transfer evidence.
 const prior=p.events.filter(e=>e.q===item.q&&e.k===item.k&&!['save','look','practice','pass'].includes(e.out));
 let out='miss';
 if(ok){
   const prev=prior.at(-1)?.out;
   if(opt.hint||prev==='hint')out='guided';
   else if(['miss','flag'].includes(prev))out='fix';
   else if(prior.length)out='repeat';
   else out='solo';
 }
 return remember(p,{...item,...opt,out})
}
function profile(p,k,now=Date.now()){
 const all=p.events.filter(e=>e.k===k), last=all.at(-1);
 const scored=all.filter(e=>['miss','fix','solo','guided','repeat'].includes(e.out));
 const learning=all.filter(e=>!['save','look','practice','pass','repeat'].includes(e.out));
 let since=-1,weak=0,passed=new Set(),fix=0,guided=0,lastWeak=null;
 for(let i=0;i<learning.length;i++){
  const e=learning[i];
  if(e.out==='miss'||e.out==='flag'){
    since=i;lastWeak=e;passed.clear();weak++;fix=0;guided=0;
  }else if(e.out==='solo')passed.add(e.q);
  else if(e.out==='fix'||e.out==='edit')fix++;
  else if(e.out==='guided'||e.out==='hint')guided++;
 }
 const lastLearning=learning.at(-1),samples=passed.size;
 let stage=last?'seen':'new',rank=0;
 if(samples>=2){stage='later';rank=5}
 else if(samples===1){stage='once';rank=since>=0?63:27}
 else if(fix){stage='recheck';rank=84}
 else if(since>=0){stage=lastWeak.out==='flag'?'inspect':'retry';rank=lastWeak.out==='flag'?82:97}
 else if(guided){stage='guided';rank=76}
 else if(last){stage=all.some(e=>e.out==='save')?'saved':'seen';rank=stage==='saved'?55:12}
 if(stage==='seen'&&all.every(e=>e.out==='practice'||e.out==='pass'))rank=0;
 const anchor=lastLearning||last,interval=stage==='later'?[1,3,7,14][Math.min(3,samples-2)]:0;
 const due=anchor?(anchor.at+interval*day):0;
 if(stage==='later'&&now>=due)rank=56;
 if(rank)rank+=Math.min(4,weak)+Math.min(2,Math.max(0,(now-(anchor?.at||now))/day));
 return {k,last,anchor,lastWeak,stage,rank,due,independent:samples,miss:scored.filter(e=>e.out==='miss').length,attempts:scored.length,sources:[...new Set(all.map(e=>e.src))],recent:all.slice(-8).reverse(),items:[...new Set(scored.map(e=>e.q))]}
}
function ranked(p,now=Date.now()){
 return [...new Set(p.events.map(e=>e.k))].filter(k=>!p.retired.includes(k)).map(k=>profile(p,k,now)).filter(s=>s.rank>0).sort((a,b)=>b.rank-a.rank||b.anchor.at-a.anchor.at);
}
function choose(p,items,except='',bias=new Map()){
 // An unseen item wins over any old one, even when its semantic score is lower.
 const pos=new Map();for(const e of p.events)if(!['look','save','practice','pass'].includes(e.out))pos.set(e.q,e.at);
 const opts=items.filter(x=>x.id!==except);if(!opts.length)return items[0];
 const sorted=opts.slice().sort((a,b)=>{
  const ap=pos.get(a.id)||0,bp=pos.get(b.id)||0;
  return ap-bp||(bias.get(b.id)||0)-(bias.get(a.id)||0)
 });
 return sorted[0]
}
const shortTitles={retry:'需要重试',recheck:'改过，待换题',inspect:'值得核对',once:'独立答过一题',guided:'用过提示',later:'隔天巩固',saved:'主动收藏',seen:'最近接触',new:'还没练过'};
function explain(s){
 switch(s.stage){
 case 'retry':return '上次在「'+s.anchor.src+'」遇到了困难。先看一个线索，再换题。';
 case 'inspect':return '上次有一处需要核对。可以先看看依据，自己决定要不要改。';
 case 'recheck':return '你已经改过原来的答案。换个例子，试试能不能独立完成。';
 case 'guided':return '上次用过提示。这次可以先自己做，卡住了再看提示。';
 case 'once':return '已经独立答对一道新题。换个说法，看能不能再认出来。';
 case 'later':return '你独立答对了 '+s.independent+' 道不同的题。隔一段时间再回来看。';
 case 'saved':return '你主动收藏了这个学习点。先用一个短句试试。';
 case 'seen':return '你最近接触过这个用法。想练时可以挑一道试试。';
 default:return '还没有答题记录。做一次练习后，再来看适合你的下一步。'
 }
}
function cleanObj(o,depth=0){
 if(depth>12)throw Error('depth');
 if(o==null||typeof o==='boolean')return o;
 if(typeof o==='number'&&Number.isFinite(o))return o;
 if(typeof o==='string'&&o.length<=16000)return trim(o,16000);
 if(Array.isArray(o)&&o.length<=1400)return o.map(x=>cleanObj(x,depth+1));
 if(typeof o!=='object'||Object.keys(o).length>400)throw Error('field');
 const v={};
 for(const [k,x] of Object.entries(o)){
    if(!idOK(k)&&!/^\d{1,3}$/.test(k))throw Error('key');
    v[k]=cleanObj(x,depth+1)
 }
 return v
}
function requireValid(ok){if(!ok)throw Error('invalid archive')}
function parse(raw){
 requireValid(typeof raw==='string'&&raw.length<=limit&&new TextEncoder().encode(raw).length<=limit);
 const c=cleanObj(JSON.parse(raw.replace(/^\uFEFF/,''))),p=fresh();
 requireValid(c?.format===version);
 for(const k of Object.keys(p)){
   const v=k==='campus'?{...campus(),...(c.campus||{})}:c[k];
   if(k==='last'){if(v)requireValid(typeof v==='object'&&typeof v.title==='string'&&idOK(v.page));}
   else if(Array.isArray(p[k]))requireValid(Array.isArray(v));
   else if(typeof p[k]==='object')requireValid(typeof v==='object'&&!Array.isArray(v)&&v);
   else requireValid(typeof p[k]===typeof v);
   p[k]=v;
 }
 requireValid(['zh','en'].includes(p.lang)&&/^(?:0|[123456]|7-9)$/.test(p.level)&&p.name.length<=36&&p.events.length<=840);
 for(const e of p.events){
   requireValid(idOK(e.k)&&idOK(e.q)&&outcomes.has(e.out)&&Number.isSafeInteger(e.at)&&e.at>0&&e.at<8640000000000000&&typeof e.hint==='boolean');
   for(const f of ['src','a','text','kind','why'])requireValid(typeof e[f]==='string'&&e[f].length<=500)
 }
 requireValid(p.files.length<=35&&p.drafts.length<=35&&p.convos.length<=35&&p.history.length<=80&&p.vocab.length<=230);
 for(const f of p.files)requireValid(idOK(f.id)&&typeof f.text==='string'&&typeof f.title==='string'&&typeof f.reply==='string'&&Array.isArray(f.messages)&&f.messages.every(t=>['me','ai'].includes(t.role)&&typeof t.text==='string'));
 for(const d of p.drafts)requireValid(idOK(d.id)&&typeof d.text==='string'&&typeof d.title==='string'&&Array.isArray(d.edits)&&d.edits.every(t=>typeof t.before==='string'&&typeof t.after==='string'));
 for(const s of p.convos)requireValid(idOK(s.id)&&idOK(s.type)&&typeof s.title==='string'&&typeof s.topic==='string'&&Array.isArray(s.messages)&&s.messages.every(t=>['me','ai'].includes(t.role)&&typeof t.text==='string')&&typeof s.input==='string');
 for(const e of p.vocab)requireValid(idOK(e.id)&&typeof e.word==='string'&&typeof e.s==='string'&&typeof e.py==='string');
 for(const h of p.history)requireValid(idOK(h.page)&&typeof h.title==='string'&&typeof h.sub==='string'&&typeof h.key==='string'&&typeof h.art==='string'&&Number.isSafeInteger(h.at));
 for(const a of [p.retired,p.notes])requireValid(a.every(idOK));
 for(const [k,t] of Object.entries(p.exams))requireValid(idOK(k)&&Number.isInteger(t.index)&&t.index>=0&&t.index<300&&Array.isArray(t.results)&&t.results.every(z=>z===null||(Number.isInteger(z.pick)&&typeof z.hint==='boolean')));
 for(const [k,v] of Object.entries(p.progress))requireValid(idOK(k)&&typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<1000000);
 return p
}
function serialize(p,compact=false){
 const obj=compact?{...fresh(),campus:{...campus(),night:p.campus.night,first:false,events:p.campus.events.filter(e=>!e.q.startsWith('private')).map(e=>({...e,text:'',a:'',why:''}))},level:p.level,lang:p.lang,started:true,reduced:p.reduced,large:p.large,notes:p.notes.slice(),progress:{...p.progress},events:p.events.filter(e=>!e.q.startsWith('private')).map(e=>({...e,text:'',a:'',why:''}))}:p;
 const s=JSON.stringify(obj);if(new TextEncoder().encode(s).length>limit)throw Error('size');return s
}
return {campus,fresh,parse,serialize,remember,answer,profile,ranked,choose,shortTitles,explain,idOK,trim,version,limit}
});
