const {launch,assert}=require('./base.cjs');
(async()=>{
 const {p,open,click,shot,wait,run,text,save,el,end}=await launch();
 await open();await shot('welcome');await click('doorSkip');await shot('desk');await click('theme');await shot('night');
 for(const route of ['go:courses','go:dict','go:exam','go:practice:talk','go:review:history']){await click(route);await shot('night'+route.split(':')[1])}
 await click('theme');await click('go:games',720);await shot('games');
 const g=p.frames()[1];if(!g)throw Error('no game frame');console.log('frame',await g.locator('body').innerText().then(t=>t.slice(0,120)));
 await click('shopMenu',460,g);await shot('shopmenu');
 await click('go:home',200);await shot('afterGame');const profile=await save();console.log('save',profile.campus.game?.ver,profile.history.map(e=>e.key));
 await end()
})().catch(e=>{console.error(String(e).slice(0,360));console.error(e.stack?.slice(-520));process.exit(1)})
