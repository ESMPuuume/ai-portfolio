/* Single-file transport. Keep file access, microphone permissions and the user's
   browser settings untouched. Only one set of models is live at a time. */
const localPayload=/*MODEL_FILES*/null;
let activeBlob='',workerKind='';
function discardPayload(){
 if(activeBlob)URL.revokeObjectURL(activeBlob);
 activeBlob='';workerKind=''
}
function embeddedFile(ids,type){
 const parts=ids.map(id=>{
  const data=$(id)?.textContent;
  if(!data)throw Error('missing asset');
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(data);
  const str=atob(data),bytes=new Uint8Array(str.length);
  for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);
  return bytes
 });
 return new Blob(parts,{type})
}
// A local HTML file and its worker have different opaque origins. Transfer immutable
// Blobs and mint object URLs inside the worker that consumes them.
function travelBootstrap(){
 const pending=[];
 self.onmessage=async({data:assets})=>{
  self.onmessage=e=>pending.push(e);
  try{
   const files=Object.create(null);
   for(const [path,asset] of Object.entries(assets))files[path]=URL.createObjectURL(asset);
   const readBlob=globalThis.fetch.bind(globalThis);
   globalThis.fetch=async resource=>{
    const name=String(resource?.url||resource),key=name.startsWith('blob:')?name:new URL(name,'https://zhiyan.invalid/').pathname;
    const url=files[key]||(Object.values(files).includes(key)?key:null);
    if(!url)return new Response(null,{status:404});
    return readBlob(url)
   };
   const modulePath=files['/runtime/transformers.min.js'];
   const mjs=Object.entries(files).find(([path])=>path.endsWith('.mjs'))[1],wasm=Object.entries(files).find(([path])=>path.endsWith('.wasm'))[1];
   /*INITIALIZE*/
   for(const e of pending)self.onmessage(e);
   pending.length=0
  }catch(error){
   self.onmessage=({data})=>self.postMessage({id:data.id,error:'offline'});
   for(const e of pending)self.onmessage(e);
   pending.length=0
  }
 }
}
function makeTravelWorker(group){
 const files=Object.create(null);
 try{
  workerKind=group;
  for(const [path,data] of Object.entries(localPayload)){
   if(path.includes('/opus-mt-')!==(group==='en')&&!path.startsWith('/runtime/'))continue;
   files[path]=embeddedFile(data,/\.(m?js)$/.test(path)?'text/javascript':path.endsWith('.wasm')?'application/wasm':path.endsWith('.json')?'application/json':'application/octet-stream');
  }
  const init=/*INFER_WORKER*/"".replace("import {env,pipeline} from './runtime/transformers.min.js';","const {env,pipeline}=await import(modulePath);").replace("self.location.origin+'/runtime/'","{mjs,wasm}");
  const code='('+travelBootstrap.toString().replace('/*INITIALIZE*/',()=>init)+')();';
  activeBlob=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  const engine=new Worker(activeBlob);
  engine.postMessage(files);
  return engine
 }catch(e){discardPayload();throw e}
}
