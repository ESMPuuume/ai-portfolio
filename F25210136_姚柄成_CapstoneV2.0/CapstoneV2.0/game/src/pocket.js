'use strict';
// The embedded edition accepts one initial snapshot from the containing studio.
// The standalone build keeps its own save slot. No microphone is requested at startup.
const connected=window.parent!==window;
let launched=!connected,paired=false;
function toDesk(kind,detail={}){
 if(connected&&launched)parent.postMessage({from:'qingchuan:21',kind,...detail},'*')
}
function note(skill,out,prompt,answer='',reason='',task=''){
 if(!connected)return;
 toDesk('study',{e:{skill,out,text:prompt,a:answer,why:reason,q:task}})
}
const craft=(act,k,disabled=false,label='')=>{
 let html=SKIN[k].replace('<button ','<button data-do="'+act+'" '+(disabled?'disabled ':''));
 if(label)html=html.replace(/aria-label="[^"]*"/,'aria-label="'+esc(label)+'"').replace(/(<span class="qc-type">)[^<]*/,(_,h)=>h+esc(label));
 return html
}
function replyBubble(op,label){
 let n=[...label].length,w=Math.max(225,Math.min(664,99+n*24));
 return SKIN.talk.replace('<button ','<button data-do="'+op+'" style="width:'+w+'px" ').replace('__WORDS__',()=>esc(label))
}
function binder(i,checked){
 return SKIN.mail[i].replace('<button ','<button data-do="reply:'+i+'" ').replace(/data-on="[01]"/,'data-on="'+(+checked)+'"').replace(/aria-pressed="\w+"/,'aria-pressed="'+checked+'"')
}
const stepKey=i=>SKIN.times[i].replace('<button ','<button data-do="time:'+(i?5:-5)+'" ').replace('class="qc-nudge"','class="qc-nudge step-time"');
function commitGame(){
 if(connected){if(launched)toDesk('state',{snap:S,where:page});return}
 try{if(!broken)localStorage.setItem(SAVE_KEY,JSON.stringify(S));writable=!broken}catch{writable=false}
}
function beginPlay(){
 if(!connected){home();hideBoot();return}
 window.addEventListener('message',e=>{
   if(e.source!==parent||e.data?.from!=='studio:21')return;
   const data=e.data;
   if(data.kind==='mute'){stopVoice();endCapture();playing=false;musicState();return}
   if(data.kind==='saved'){message(data.ok?'合照已保存。':'没有保存合照。');return}
   if(paired||data.kind!=='init')return;
   paired=true;launched=true;
   try{
     if(data.snap?.ver===1){S={...freshState(),...data.snap}}
     else S.style=data.style===0?0:data.style===2?2:1;
     S.night=!!data.night;S.lowMotion=!!data.reduced;app.classList.toggle('night',S.night);app.classList.toggle('reduced',S.lowMotion);
     home();
     const routes={echo:()=>levelMenu('e'),shop:()=>levelMenu('f'),story:()=>storyEntry(),five:()=>openCounter(),memories:()=>memories(),
       carry:()=>{if(S.story&&!S.story.done)continueStory();else storyEntry()}};
     if(Object.hasOwn(routes,data.route))routes[data.route]();
   }catch{S=freshState();home();message('这份游戏进度无法接续，已回到游戏室。')}
   hideBoot();
 });
 parent.postMessage({from:'qingchuan:21',kind:'ready'},'*');
}
function hideBoot(){
 const boot=$('#boot');if(!boot)return;
 if(connected){boot.remove();return}
 requestAnimationFrame(()=>{setTimeout(()=>{boot.style.opacity=0;setTimeout(()=>boot.remove(),365)},S.lowMotion?50:600)})
}
document.addEventListener('pointerdown',e=>{
 const t=e.target.closest('.qc-key,.qc-choice,.qc-post,.qc-nudge');if(!t||t.disabled||S.lowMotion)return;t.classList.remove('pulse');void t.offsetWidth;t.classList.add('pulse');setTimeout(()=>t.classList.remove('pulse'),490)
});
