const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const local=(where='build/index.html')=>require('url').pathToFileURL(path.resolve(where)).href;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const launch=async(opt={})=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio','--disable-background-networking','--disable-background-timer-throttling','--no-first-run','--disable-default-apps',...(opt.args||[])]});
const context=await browser.newContext({viewport:{width:1440,height:810},...(opt.context||{})});const p=await context.newPage();
const issues=[],network=[];p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(-700));issues.push(e.message)});p.on('console',m=>{if(['warning','error'].includes(m.type())){console.log(m.type(),m.text().slice(0,120));issues.push(m.text().slice(0,120))}});
await p.route(/^https?:/i,route=>{network.push(route.request().url().split('?')[0]);route.abort()});
p.setDefaultTimeout(4000);
const shot=async(name,ms=355)=>{await p.waitForTimeout(ms);await p.screenshot({path:'proof/'+name+'.png',animations:'allow'})};
const click=async(k,delay=0,opts={})=>{await p.locator('[data-do="'+k+'"]:visible').last().click(opts);if(delay)await p.waitForTimeout(delay)};
const go=async(where=opt.where||'build/index.html')=>{await p.goto(local(where));await p.waitForSelector('#boot',{state:'detached'})};
return {browser,p,go,shot,click,issues,network,context}
};
module.exports={local,launch,wait}