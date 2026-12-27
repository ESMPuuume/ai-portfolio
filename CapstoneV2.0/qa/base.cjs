'use strict';
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('assert/strict');
const launch=async({size=[1440,846],page='studio/build/Studio.html',motion='reduce',out='checks',proof=true,extra=null}={})=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio','--disable-background-networking','--disable-background-timer-throttling','--no-first-run','--disable-default-apps','--disable-sync','--disable-features=WebRtcAllowInputVolumeAdjustment']});
 const ctx=await browser.newContext({viewport:{width:size[0],height:size[1]},acceptDownloads:true,permissions:[],reducedMotion:motion});
 const p=await ctx.newPage(),errors=[],network=[],warnings=[];
 if(extra)await extra(p);
 p.on('pageerror',e=>{console.error('JS',e.message.slice(0,280),e.stack?.slice(-470));errors.push(e.message.slice(0,290))});
 p.on('console',m=>{if(['warning','error'].includes(m.type())){const t=m.text().slice(0,350);console.log(m.type(),t);(m.type()==='error'?errors:warnings).push(t)}});
 await ctx.route(/^https?:/i,r=>{network.push(r.request().url().split('?')[0]);r.abort()});
 const wait=t=>p.waitForTimeout(t),el=(k,where=p)=>where.locator('[data-do="'+k+'"]:visible').last(),click=async(k,w=0,where=p)=>{const o=el(k,where);await o.click({timeout:4400});if(w)await wait(w)};
 const shot=async(id,pause=100)=>{if(!proof)return;if(pause)await wait(pause);await p.screenshot({path:out+'/'+id+'.png',animations:'allow'})};
 const text=(s='body')=>p.locator(s).first().innerText(),value=s=>p.locator(s).first().inputValue();
 const fill=(s,q)=>p.locator('#'+s).fill(q);
 const run=async k=>p.evaluate(cmd=>{let b=document.querySelector('#app button[data-do="'+cmd+'"]');if(!b){b=document.createElement("button");b.dataset.do=cmd;document.body.append(b)}b.click();if(b.parentNode===document.body)b.remove()},k);
 const save=async(min='full')=>{
  const down=p.waitForEvent('download',{timeout:3000});
  await run('export:'+min);const file=await down;const data=fs.readFileSync(await file.path(),'utf8');await file.delete();return JSON.parse(data)
 };
 const load=async(data)=>{await p.locator('#loadProfile').setInputFiles({name:'profile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await click('importNow')};
 const open=async()=>{p.setDefaultTimeout(4600);await p.goto(require('url').pathToFileURL(path.resolve(page)).href);await p.waitForSelector('html[data-loaded=yes]');await p.waitForSelector('#launch',{state:'detached'})};
 const end=async()=>{await browser.close();assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log('No unexpected HTTP requests or JS errors.')};
 return{browser,ctx,p,shot,click,el,text,value,fill,wait,errors,network,warnings,run,save,load,open,end}
};
module.exports={launch,assert,fs};
