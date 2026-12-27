'use strict';
// An explanation lives behind the corner '?' except where it is the actual
// objective (the street destination and the sound constraint on the pass).
function activeTask(){return !scene.inert&&!scene.classList.contains('in-talk')&&!overlay?$('#goalStrip'):null}
function clearTaskFeedback(){clearTimeout(timeoutToast);$('#toast').className=''}
function taskFeedback(){return false}
function mission(title,detail,keys='',action='',verb=''){
 clearTaskFeedback();
 const bar=$('.gamebar')||$('.river-nav');
 let el=$('#goalStrip');
 if(!el){
  el=document.createElement('aside');el.id='goalStrip';
  el.className=action?'goal-strip map-mission':'help-socket';
  el.setAttribute('aria-label','任务说明');
  if(action)scene.append(el);
  else if(page==='echo')$('.dock-tools').insertBefore(el,$('.opt-river'));
  else if(bar)bar.insertBefore(el,bar.lastElementChild);
  else scene.append(el)
 }
 el.info={title,detail,keys};
 if(action){
  el.innerHTML=btn('taskInfo',I('Flag',22)+'<span class="goal-title">'+esc(title)+'</span>','goal-toggle','任务详情（?）')+btn(action,verb+I('ChevronRight',18),'quest-card goal-go');
 }else if(!el.firstChild){
  el.innerHTML=btn('taskInfo',I('CircleHelp',25),'round goal-toggle','玩法说明（?）','aria-haspopup="dialog" aria-keyshortcuts="?"')
 }
 const assist={shop:'hintF',schedule:'hintTime',album:'photoHelp',camera:'centerCam'}[page];
 if(assist&&!$('.partner'))scene.insertAdjacentHTML('beforeend',partner(assist));
 if(page==='shop')$('.partner').classList.toggle('eager',S.shop.checked.includes('err'))
}
function infoBody(data){
 return `<div class="task-help"><h2>${esc(data.title)}</h2><p>${esc(data.detail)}</p>${data.keys?'<div class="controls-note">'+I('Keyboard',21)+' '+esc(data.keys)+'</div>':''}</div>`
}
function showTaskInfo(){
 const el=activeTask();if(!el)return;
 if(inRun())return pauseRun(el.info);
 const help={echo:'howE',shop:'howF',street:'howS'}[page];
 const manual=help?btn(help,'完整玩法'+I('ChevronRight',16),'task-manual'):'';
 const extra=page==='echo'||page==='shop'?'<details class="fold"><summary>星星规则</summary>'+marksText(page==='echo'?'e':'f')+'</details>':'';
 dialog('taskInfo',`<div class="goal-help-label">${I('Flag',18)} 玩法 ${manual}</div>${infoBody(el.info)}${extra}`,'field-note');
 const box=modal.querySelector('.field-note'),field=app.getBoundingClientRect(),point=el.getBoundingClientRect();
 const scale=field.width/1440,middle=(point.x-field.x+point.width/2)/scale;
 const x=clamp(middle-box.offsetWidth/2,22,1418-box.offsetWidth);
 Object.assign(box.style,{position:'absolute',left:x+'px',top:((point.bottom-field.y)/scale+16)+'px'});
 box.dataset.anchor='down';box.style.setProperty('--arrow',clamp(middle-x,35,box.offsetWidth-35)+'px');
 modal.querySelector('.quit').focus({preventScroll:true})
}
// Selection cues target whole groups. No solver, course answer, or speech label
// is consulted here. Motion ends automatically and can be disabled entirely.
function cue(selector,kind='ready'){
 for(const el of $$(selector))if(!el.disabled)el.dataset.cue=kind
}
function forgetCue(selector){
 for(const el of $$(selector))delete el.dataset.cue
}
function handoff(selector,yes){
 const el=$(selector);if(!el)return;
 if(yes&&!el.disabled){if(!el.dataset.cue)el.dataset.cue='ready'}else delete el.dataset.cue
}
