'use strict';
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const origin='https://zhiyan-studio.example';
const launch=()=>chromium.launch({channel:'msedge',headless:true,args:['--mute-audio','--disable-audio-input','--disable-audio-output','--disable-background-networking','--disable-component-update','--disable-extensions']});
const use=async(browser,doc='build/Studio.html',width=1440,height=900,alter=x=>x,opts={})=>{
 const ctx=await browser.newContext({viewport:{width,height},locale:'zh-CN',serviceWorkers:'block',...opts});
 const p=await ctx.newPage();p.log=[];p.escapes=[];p.errors=[];
 p.on('pageerror',e=>{p.errors.push(e.stack);console.error(e.stack)});
 p.on('console',e=>{if(['warning','error'].includes(e.type())){p.log.push(e.text());if(e.type()==='error')console.error(e.text().slice(0,300))}});
 await ctx.route('**/*',async r=>{
  const url=new URL(r.request().url());
  if(url.origin!==origin){p.escapes.push(url.hostname);return r.abort()}
  const f=url.pathname.slice(1);
  if(f==='index.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:doc?alter(fs.readFileSync(doc,'utf8')):'<html></html>'});
  if(!f||f.includes('..')||!fs.existsSync('extras/'+f))return r.fulfill({status:404,body:''});
  return r.fulfill({path:'extras/'+f,contentType:({js:'application/javascript',mjs:'application/javascript',wasm:'application/wasm',json:'application/json'})[f.split('.').at(-1)]||'application/octet-stream'})
 });
 await p.goto(origin+'/index.html');return p
};
module.exports={launch,use,origin};
