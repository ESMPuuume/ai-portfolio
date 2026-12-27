/* Optional models for the installed desktop builds. No telemetry, no remote model requests.
   Always run in a dedicated module worker. The foreground can stop it at any time. */
import {env,pipeline} from './runtime/transformers.min.js';
env.allowLocalModels=true;
env.allowRemoteModels=false;
env.useBrowserCache=false;
env.useFSCache=false;
env.localModelPath='/models/';
env.backends.onnx.wasm.wasmPaths=self.location.origin+'/runtime/';
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.wasm.proxy=false;
const loaded=Object.create(null);
let active=false;
function getModel(which){
 if(!loaded[which]){
   const task=which==='en'?'translation':'feature-extraction';
   const path=which==='en'?'Xenova/opus-mt-zh-en':'Xenova/bge-small-zh-v1.5';
   loaded[which]=pipeline(task,path,{device:'wasm',dtype:'q8',local_files_only:true});
 }
 return loaded[which];
}
async function translate(text){
 const fn=await getModel('en'),out=[];
 const sentences=text.trim().match(/[^。！？!?\n]+[。！？!?]?/gu)||[];
 for(const s of sentences){
   if(s.length>180)throw Error('long');
   const result=await fn(s,{max_new_tokens:Math.min(160,Math.max(30,s.length*3)),num_beams:2,do_sample:false});
   const answer=result[0]?.translation_text;
   if(!answer||!answer.trim())throw Error('unavailable');
   out.push(answer.trim());
 }
 if(!out.length)throw Error('empty');
 return out.join(' ');
}
async function vector(text){
 const fn=await getModel('read');
 const v=await fn(text,{pooling:'cls',normalize:true});return new Float32Array(v.data);
}
self.onmessage=async({data})=>{
 if(active)return;
 const {id,type,text,docs}=data||{};
 if(!Number.isSafeInteger(id))return;
 active=true;
 try{
    let result;
    if(type==='read'&&Array.isArray(text)&&text.length>0&&text.length<=8&&text.every(x=>typeof x==='string'&&x.length>0&&x.length<=620)){
       result=[];for(const clause of text)result.push(Array.from(await vector(clause),n=>Math.round(n*1e6)/1e6))
    }else if(type==='index'&&Array.isArray(docs)&&docs.length<120){
       result=[];for(const d of docs)result.push(Array.from(await vector(d),n=>Math.round(n*1e6)/1e6));
    }else if(typeof text==='string'&&text.length<=600&&text.trim()&&type==='en'){
       result=await translate(text);
    }else throw Error('bad data');
    self.postMessage({id,result});
 }catch(e){
    self.postMessage({id,error:e.message==='long'?'long':'offline'});
 }finally{active=false}
};
