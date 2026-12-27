// The game lives in a script-only, opaque-origin document. It has no filesystem,
// profile, WebView host or model access. Parent processes only typed events.
const ports={home:'晴川街游戏室',echo:'回声小径',shop:'街角花店',five:'五枝花',story:'第七张合照',carry:'第七张合照',memories:'回忆册'};
const arcadeRoute=w=>!w||w==='home'?'home':w.startsWith('echo')?'echo':w==='counter'?'five':w.startsWith('shop')?'shop':w==='storyMenu'?'story':'carry';
const postGame=(kind,data={})=>$('qcFrame')?.contentWindow?.postMessage({from:'studio:21',kind,...data},'*');
view('games',()=>`<section class="gameHall">
 <div class="gameStrip">${item('ChevronLeft',tr('自习室','Home'),'go:home','hallExit',19)}${sep}
 <span id="gameHeading">晴川街游戏室</span>${gap}<span id="hallPulse" role="status"></span>${item('NotebookTabs',tr('练习记录','Practice log'),'go:river','hallLog',18)}</div>
 <div class="screenBox"><iframe id="qcFrame" sandbox="allow-scripts" referrerpolicy="no-referrer" title="晴川街游戏室" allow="microphone 'none'; camera 'none'; geolocation 'none'"></iframe></div>
 </section>`,(key)=>{
 const f=$('qcFrame');U.lastPort=null;U.arcadeBoot=false;f.srcdoc=ARCADE;
});
const allowedGameSkills=new Set(['direction','difference','replace','order','request','borrow','return','schedule','delay','timing','sequence','hear','phonetic']);
window.addEventListener('message',event=>{
 const e=event.data,f=$('qcFrame');
 if(here.page!=='games'||!f||event.source!==f.contentWindow||e?.from!=='qingchuan:21')return;
 if(e.kind==='ready'&&!U.arcadeBoot){
   U.arcadeBoot=true;
   postGame('init',{snap:qc().game,night:qc().night,reduced:noMotion(),style:['0','1','2'].includes(P.level)?0:['5','6','7-9'].includes(P.level)?2:1,route:Object.hasOwn(ports,here.key)?here.key:'home'});return
 }
 if(!U.arcadeBoot)return;
 if(e.kind==='state'&&e.snap?.ver===1){
    if(!qc().game&&!e.snap.story&&!e.snap.shop&&!e.snap.counter&&!e.snap.echo&&!e.snap.ended?.length&&e.snap.night===qc().night&&e.snap.style===(['0','1','2'].includes(P.level)?0:['5','6','7-9'].includes(P.level)?2:1))return;
    qc().game=e.snap;
    if(qc().night!==!!e.snap.night){qc().night=!!e.snap.night;document.documentElement.classList.toggle('night',qc().night)}
    changed()
 }
 if(e.kind==='location'&&typeof e.where==='string'){
   const route=arcadeRoute(e.where);
   if(!U.lastPort||route!=='home'&&route!==U.lastPort){
     const key=route==='carry'?'story':route;
     U.lastPort=route;qc().room=route;
     rememberEntry(ports[route],tr('游戏室','Game room'),route==='echo'?'stream':route==='shop'?'afternoon':'cinema','games',key,route!=='home')
   }
   $('gameHeading').textContent=ports[route]
 }
 if(e.kind==='motion'&&typeof e.reduced==='boolean'&&!mediaReduced.matches){P.reduced=e.reduced;changed()}
 if(e.kind==='visit'){
   if(e.route!=='voice')return go('river');
   const pair=Array.isArray(e.pair)?e.pair.slice(0,2):[];
   return inspectPair(pair)
 }
 if(e.kind==='study'){
   const v=e.e;if(!v||!allowedGameSkills.has(v.skill)||!['look','miss','guided','practice'].includes(v.out))return;
   const key=arcadeRoute(qc().room==='five'?'counter':qc().room||'home'),src=ports[key]||'晴川街';
   addPoint(v.skill,'game.'+String(v.q||'task').replace(/[^a-zA-Z0-9.-]/g,'').slice(0,65),src,v.text,v.a,v.why,v.out,'game');
   const t=$('hallPulse');
   t.textContent=tr('已记录','Saved')+'  ·  '+skillName(v.skill);
   animate(t,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],380);
 }
 if(e.kind==='photo'&&typeof e.url==='string'&&e.url.length<11400000&&/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(e.url)){
   if(native){U.photoId=String(Date.now());host.postMessage('photo|'+U.photoId+'|'+e.url.split(',')[1]);return}
   const a=document.createElement('a');a.download='晴川街_第七张合照.png';a.href=e.url;a.click();postGame('saved',{ok:true})
 }
});
window.photoReceipt=(id,ok)=>{if(U.photoId===id){delete U.photoId;postGame('saved',{ok:!!ok})}};
