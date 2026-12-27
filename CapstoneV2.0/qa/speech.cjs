const {launch,assert}=require('./base.cjs');
(async()=>{
 const {p,click:c,shot,open,save,load,el,text,end,wait,run}=await launch({extra:p=>p.addInitScript(()=>{
  window.testPlays=0;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.muted=true;this.volume=0;++window.testPlays;return play.call(this)}
 })});
 await open();await c('language');await c('door:0');await c('doorStart');await shot('vocal');await c('phTab:pairs');await c('soundUnit:1');await c('soundType:end');await shot('ending');
 await c('both');await c('close');assert.equal(await p.evaluate(()=>window.testPlays),0);
 await c('soundType:tone');await c('acoustic');await shot('pitch');await c('both');await c('unmute');
 assert.equal(await p.evaluate(()=>window.testPlays),0);await c('both');await wait(3700);assert.equal(await p.evaluate(()=>window.testPlays),2);
 await c('acoustic');await c('soundType:end');await c('soundTest');
 assert.equal(await el('listenPick:0').count(),0);await shot('blind');await c('listenOnly');await c('listenPick:0');await shot('heard');await c('listenSubmit');await shot('answered');
 assert.match(await text('.drillFeedback'),/shāng|shān/);await c('demoSounds');await c('voiceMenu');await shot('allSounds');await c('soundUnit:3');
 const prof=await save();assert.equal(prof.campus.heard.unit1,1);assert.equal(prof.campus.events.filter(e=>e.kind==='ear').length,1);await load(prof);
 await c('resume');await shot('newPair');assert.match(await text('.soundTitle'),/b \/ p/);
 await run('go:voice:v9');await c('acoustic');await shot('ma');
 await end();console.log('PASS: muted at boot, explicit session permission, no answer before playback, hidden injected test playback volume zero, no real microphone. 1 marked ear answer.')
})().catch(e=>{console.error(e.stack?.slice(0,750));process.exit(1)})
