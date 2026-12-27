'use strict';
function doAction(code,el){
 if(locked||!code)return;
 const [act,a,b]=code.split(':');
 if(counterAction(act,a,b))return;
 if(studioAction(act,a,b,el))return;
 switch(act){
 case 'taskInfo':showTaskInfo();break;
 case 'home':home();break;
 case 'quickGuide':quickGuide();break;
 case 'forget':forgetProgress();break;
 case 'confirmedForget':clearLocal();break;
 case 'options':options();break;
 case 'credits':credits();break;
 case 'memories':memories();break;
 case 'close':if(returnToOwner())return;if(overlay==='record')return finishReview();if(overlay==='win')return home();closeDialog();break;
 case 'music':playing=!playing;musicState();if(overlay==='options')options();else home();break;
 case 'night':S.night=!S.night;store();app.classList.toggle('night',S.night);if(overlay==='options'){if(page==='home'){home()}options()}else home();break;
 case 'reduce':if(connected&&matchMedia('(prefers-reduced-motion: reduce)').matches){message('系统已开启减少动态效果。');break}S.lowMotion=!S.lowMotion;if(connected)toDesk('motion',{reduced:S.lowMotion});app.classList.toggle('reduced',S.lowMotion);store();options();break;
 default:if(!echoAction(act,a,b,el)&&!flowerAction(act,a,b)&&!arcadeAction(act,a)&&!storyAction(act,a,b,el))console.warn('Unknown action '+code)
 }
}
let drag=null,swallow=0;
function localPoint(evt){
 const bounds=app.getBoundingClientRect(),k=bounds.width/1440;return {x:(evt.clientX-bounds.left)/k,y:(evt.clientY-bounds.top)/k}
}
function resetDrag(){
 if(drag?.type==='crane'&&drag.line)endCraneDrag(drag);
 drag?.ghost?.remove();drag=null;app.classList.remove('dragging');$$('.drop-over').forEach(e=>e.classList.remove('drop-over'))
}
function initDrag(e){
 if(!e.isPrimary||locked||overlay||e.button!==0)return;
 scene.classList.remove('using-keys');
 const orig=e.target.closest('[data-drag]');if(!orig||orig.disabled)return;
 const {x,y}=localPoint(e);
 drag={id:e.pointerId,orig,x,y,type:orig.dataset.drag}
}
function dragTarget(e,d){
 const el=document.elementFromPoint(e.clientX,e.clientY);if(!el)return null;
 if(d.type==='crane')return el.closest('.pad-spot:not(.me) .pad');
 if(d.type==='photo')return el.closest('[data-tile]');
 if(d.type==='stock'||S.shop?.mix){let z=el.closest('[data-drop]');return z?.classList.contains('bunch')?z:z?.querySelector('.bunch')}
 return el.closest('[data-bud]')
}
function tryDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,{x,y}=localPoint(e);if(!d.ghost&&!d.line&&Math.hypot(x-d.x,y-d.y)<9)return;
 e.preventDefault();
 if(d.type==='crane')return moveCrane(d,x,y,dragTarget(e,d));
 if(!d.ghost){
  if(d.type==='bud'&&S.shop.mix){resetDrag();return}
  let ghost=document.createElement('div');ghost.className='dragghost'+(d.type==='photo'?' photo-ghost':'');
  ghost.innerHTML=d.orig.querySelector(d.type==='photo'?'.photo':'.stem').outerHTML;fx.append(ghost);d.ghost=ghost;app.classList.add('dragging')
 }
 d.ghost.style.left=x+'px';d.ghost.style.top=y+'px';
 $$('.drop-over').forEach(n=>n.classList.remove('drop-over'));let dest=dragTarget(e,d);if(dest!==d.orig)dest?.classList.add('drop-over')
}
function releaseDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,dest=dragTarget(e,d);resetDrag();
 if(d.type==='crane'&&d.line){
  e.preventDefault();swallow=performance.now()+135;
  if(!dest||!d.orig.isConnected||page!=='echo'||overlay||locked||S.echo.listen||S.echo.done)return;
  const k=echoPoints(S.echo)[+dest.dataset.key]?.k;
  if(!k||k===S.echo.pos||(S.echo.wrong&&k===S.echo.selected))return;
  S.echo.selected=k;S.echo.wrong=false;S.echo.note='';fly(true);return
 }
 if(d.ghost){e.preventDefault();swallow=performance.now()+120;
  if(!dest||d.orig===dest||!d.orig.isConnected||overlay)return;
  if(d.type==='photo'){swapPhotos(+d.orig.dataset.tile,+dest.dataset.tile);return}
  if(d.type==='stock')addBud(d.orig.dataset.do.split(':')[1],+dest.dataset.drop);
  else if(dest.dataset.bud)swapBud(d.orig.dataset.bud.split(',').map(Number),dest.dataset.bud.split(',').map(Number))
 }
}
document.addEventListener('pointerdown',initDrag);
document.addEventListener('pointermove',tryDrag);
document.addEventListener('pointerup',releaseDrag);
document.addEventListener('pointercancel',resetDrag);
app.addEventListener('click',e=>{
 if(performance.now()<swallow||locked)return;
 if(e.target===modal&&['print','markInfo','lexicon'].includes(overlay)){returnToOwner();return}
 if(e.target===modal&&overlay==='taskInfo'){closeDialog();return}
 let btnEl=e.target.closest('[data-do]');if(btnEl&&!btnEl.disabled){if(overlay&&!modal.contains(btnEl))return;doAction(btnEl.dataset.do,btnEl);return}
 if(!overlay&&page==='street'&&e.target.closest('.walk-area')&&!$('.talkbox'))roadClick(e)
});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
 const key=e.key;
 if(overlay==='print'&&printKey(e))return;
 if(!overlay&&page==='echoRelay'&&/^[1-4]$/.test(key))scene.classList.add('using-keys');
 if(key==='Escape'&&returnToOwner()){e.preventDefault();return}
 if(!overlay&&!locked&&!drag&&page==='echo'&&!e.target.matches('textarea,input')&&S.echo&&!S.echo.done&&/^[1-8]$/.test(key))scene.classList.add('using-keys');
 if(drag?.type==='crane'&&drag.line){
  e.preventDefault();if(key==='Escape'){swallow=performance.now()+150;resetDrag()}return
 }
 if(key==='?'&&!overlay&&!locked&&!e.target.matches('textarea,input')&&activeTask()){
  e.preventDefault();if(!e.repeat)showTaskInfo();return
 }
 if((key==='Escape'||key==='?')&&overlay==='taskInfo'){e.preventDefault();if(!e.repeat)closeDialog();return}
 if(key===' '&&e.target.matches('[data-do="taskInfo"]'))return;
 if(key==='Escape'){e.preventDefault();if(!e.repeat){resetDrag();if(overlay==='record')finishReview();else backDefault()}return}
 if(overlay||locked||e.target.matches('textarea,input,summary'))return;
 if(arcadeKey(e))return;
 if(page==='street'&&walkKey(e))return;
 if(page==='camera'&&cameraKey(e))return;
 if(e.repeat)return;
 if(page==='echo'&&!S.echo.done){
  if(/^[1-8]$/.test(key)){let g=S.echo,p=echoPtsNow(g)[Number(key)-1];if(p){chooseStone(echoPoints(g).findIndex(q=>q.k===p.k));e.preventDefault()}}
  if(key===' '&&S.echo.selected){e.preventDefault();fly()}
  else if(key.toLowerCase()==='r'&&S.echo.listen)doAction('rehear')
 }
});
window.addEventListener('blur',()=>{resetDrag();haltWalk();if(recorder?.state==='recording')recorder.stop()});
window.addEventListener('resize',resize);
window.addEventListener('pagehide',()=>{stopVoice();endCapture();store()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopVoice();haltWalk();if(recorder?.state==='recording')recorder.stop();store()}musicState()});
resize();beginPlay();
