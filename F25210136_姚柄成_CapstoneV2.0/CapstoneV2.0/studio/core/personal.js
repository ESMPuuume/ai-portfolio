/* Exercises created from the current student's unedited text, not a bank answer.
   Explanations only cover the structure that actually occurs in the sentence. */
(function(root,build){
 if(typeof module==='object'&&module.exports)module.exports=build(require('./reading.js'));
 else root.makePersonal=build
})(globalThis,function(R){
'use strict';
const inText=(text,i)=>{
 let start=i;while(start>0&&!/[。？！?!\n]/.test(text[start-1]))--start;
 const next=text.slice(i).search(/[。？！?!\n]/);
 const stop=next<0?text.length:i+next+1;
 const low=Math.max(start,i-30),high=Math.min(stop,i+40);
 return {s:(low>start?'…':'')+text.slice(low,high)+(stop>high?'…':''),i:i-low+(low>start?1:0)}
};
function getLogical(text,level){
 const m=/(只有|只要)([^\n，,才就。？！?；;]{1,13})[，,]?(才|就)(?:能够|可以|能)?([^\n，,才就。？！?；;]{1,17})(?:[。！!]|$)/u.exec(text);
 if(!m||m[1]==='只有'&&m[3]!=='才'||m[1]==='只要'&&m[3]!=='就'||/不|也|未|没|别|并非|除非|这样|哪|吗|才华|个人|否则|想要|什么|怎么|然而|因为|问题/.test(m[0])||/不|并非|不是|没有|未|并未|没说|不一定|反问|谁说/.test(text.slice(Math.max(0,m.index-10),m.index)))return null;
 const need=m[1]==='只有',sentence=m[0],rule=m[1]+'……'+m[3]+'……';
 const choices=['少了前面的条件，后面的事就办不到。','有了前面的条件，后面的事就办得到。'];
 const order=Array.from(sentence).reduce((s,c)=>s+c.codePointAt(0),0)%2;
 if(order)choices.reverse();
 let question=level==='4'?'哪一句准确保留了原文的条件关系？':'“'+m[2]+'”这个条件，原文怎么说？';
 if(level==='3'&&need&&/^(报名|登记|刷卡|买了?票|报名成功|办了?证|预约|交了?表|签到)$/.test(m[2])){
  const action=m[2].replace('了','');
  question='想'+m[4]+'，可以不'+action+'吗？';
  const positive='不可以。要先'+action+'。',negative='可以。不'+action+'也行。';
  choices.splice(0,2,...(order?[negative,positive]:[positive,negative]))
 }
 const answer=choices[need?order:1-order];
 return {op:'condition',i:m.index,n:2,s:sentence,focused:m[1],label:'条件句',card:'C06',ref:need?979:978,heading:'读条件，找依据',
  q:question,
  choices,answer,why:need?'“'+rule+'”把“'+m[2]+'”说成不能少的条件。只凭这句，不保证结果。':'“'+rule+'”表示有了“'+m[2]+'”就够了。原句没说只有这一种办法。',
  link:'三级语法 · 条件句 · PDF 第 394 页'}
}
function toneTask(text,t){
 const v=inText(text,t.i);
 const options=Array.from(new Set([t.p,...t.alts.map(x=>x.p)]));
 if(options.length<2||!t.id||t.tag!=='context'||t.w.length!==1||v.s.length<2)return null;
 const mult=R.tokenize(text).filter(x=>x.w===t.w&&x.id&&x.tag==='context');
 const j=mult.findIndex(x=>x.i===t.i);
 const offset=Math.max(0,v.i);
 return {op:'tone',i:t.i,n:t.w.length,s:v.s,b:offset,focused:t.w,label:'语境选音',heading:'看这一次的用法',q:'标出的“'+t.w+'”在这里怎么读？',choices:options.sort(),answer:t.p,why:t.g,ref:t.id,card:t.card,
         contrast:mult.length>1&&j>=0?mult.filter(x=>x.p!==t.p).slice(0,1).map(x=>x.w+'　'+x.p+'　'+x.g).join(''):''}
}
function cloze(text,t){
 const x=inText(text,t.i);
 if(t.w.length<1||t.w.length>10||!R.han(t.w)||[...x.s].length<3||/[\s，,。？?！!]/.test(t.w)||x.i<0||x.s.slice(x.i,x.i+t.w.length)!==t.w)return null;
 return {op:'cloze',i:t.i,n:t.w.length,s:x.s,b:x.i,focused:t.w,label:'原句补词',heading:'凭记忆，补回原文',q:'你会在这里写什么？',answer:t.w,why:'这里只比较原文字词。意思相近的说法也可能适合这句话。',ref:t.id,card:t.card}
}
function options(text,level='plain',pick=null){
 const ts=R.tokenize(text);
 const focus=pick||ts.find(x=>toneTaskPossible(x))||ts.filter(x=>x.id&&x.w.length>1).sort((x,y)=>weight(y)-weight(x))[0]||ts.find(x=>R.han(x.w)&&x.w.length>1)||ts.find(x=>R.han(x.w));
 function toneTaskPossible(t){return t.tag==='context'&&t.alts?.some(x=>x.p!==t.p)}
 function weight(t){const l=parseInt(R.byId.get(t.id)?.level,10);const atGoal=level==='plain'?0:l===Number(level)?3:l>Number(level)?1:0;return atGoal+(t.card?2:0)+(t.w.length>1?1:0)}
 if(!focus)return [];
 const structure=getLogical(text,level),word=cloze(text,focus),tone=toneTaskPossible(focus)?toneTask(text,focus):null;
 return (pick?[tone,word,structure&&structure.s.includes(focus.w)?structure:null]:[structure,tone,word]).filter(Boolean)
}
return {options,getLogical,toneTask,cloze}
});
