(function(root,init){
 if(typeof module==='object'&&module.exports)module.exports=init(require('./lesson.js'));
 else root.makeProfile=init
})(globalThis,function(Z){
'use strict';
const schema='zhiyan.studio.v4',max=4*1024*1024;
function blank(){return {format:schema,goal:'plain',large:false,last:'',draft:'',mode:'read',own:[],pages:{},notes:[],reviews:[],drills:[]}}
function minimal(p){return {...blank(),goal:p.goal,large:p.large,notes:p.notes.slice()}}
function serialize(p,full=true){
 const text=JSON.stringify(full?p:minimal(p));
 if(new TextEncoder().encode(text).length>max)throw Error('size');
 return text
}
function load(text,stock,ids){
 function must(ok){if(!ok)throw Error('invalid')}
 must(typeof text==='string'&&text.length>0&&text.length<=max&&new TextEncoder().encode(text).length<=max);
 const x=JSON.parse(text.replace(/^\uFEFF/,''));
 must(x&&x.format===schema&&['plain','3','4'].includes(x.goal)&&typeof x.large==='boolean'&&['read','writing'].includes(x.mode));
 const list=(v,n)=>{must(Array.isArray(v)&&v.length<=n);return v};
 const string=(v,n,empty=true)=>{must(typeof v==='string'&&v.length<=n&&(!(!empty&&!Z.clean(v)))&&!/[\u0000-\u0008\u000b\f\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(v));return v};
 const date=t=>{must(Number.isSafeInteger(t)&&t>0&&t<8640000000000000);return t};
 const b=blank(),known=new Set(stock),valid=id=>ids.includes(id),seen=new Set();
 b.goal=x.goal;b.mode=x.mode;b.large=x.large;b.draft=string(x.draft,3000);
 b.own=list(x.own,80).map(o=>{
  must(o&&/^m[0-9]{13,17}$/.test(o.id)&&!known.has(o.id)&&typeof o.id==='string'&&['read','writing','pair'].includes(o.kind));
  known.add(o.id);
  return {id:o.id,title:string(o.title,42,false),text:string(o.text,3000,o.kind==='writing'),kind:o.kind,created:date(o.created)};
 });
 must(x.last===''||known.has(x.last));b.last=x.last;
 must(x.pages&&typeof x.pages==='object'&&!Array.isArray(x.pages));
 for(const [key,v] of Object.entries(x.pages)){
   must(known.has(key)&&v&&typeof v.tip==='boolean'&&typeof v.model==='boolean');
   const shots=list(v.shots,80).map(t=>{
      must(typeof t.tip==='boolean'&&typeof t.model==='boolean'&&['plain','3','4'].includes(t.goal));
      return {a:string(t.a,800,false),t:date(t.t),tip:t.tip,model:t.model,goal:t.goal}
   });
   b.pages[key]={draft:string(v.draft,800),tip:v.tip,model:v.model,shots};
 }
 b.notes=list(x.notes,ids.length).map(k=>{must(valid(k)&&!seen.has(k));seen.add(k);return k});
 b.reviews=list(x.reviews,1000).map(v=>{
   must(v&&valid(v.k)&&Number.isInteger(v.n)&&v.n>=0&&v.n<2&&typeof v.ok==='boolean'&&Number.isInteger(v.a)&&v.a>=0&&v.a<3);
   return {k:v.k,n:v.n,a:v.a,ok:v.ok,t:date(v.t)}
 });
 b.drills=list(x.drills===undefined?[]:x.drills,1000).map(v=>{
  must(v&&known.has(v.id)&&['condition','tone','cloze'].includes(v.op)&&Number.isSafeInteger(v.i)&&v.i>=0&&v.i<3000&&Number.isSafeInteger(v.n)&&v.n>=1&&v.n<=10&&['plain','3','4'].includes(v.goal)&&typeof v.used==='boolean');
  return {id:v.id,op:v.op,i:v.i,n:v.n,a:string(v.a,70,false),t:date(v.t),goal:v.goal,used:v.used};
 });
 return b
}
return {schema,max,blank,load,serialize,minimal}
});
