'use strict';
// Optional short runs. A paused round keeps its clock; no arcade score counts as a lesson star.
let run=null,beatTimer=0,timerRAF=0,beatSerial=0;
const inRun=()=>page==='echoRelay'||page==='shopRush';
const arcadeBest=k=>S.records?.[k]||0;
const updateBest=r=>{S.records??={};S.records[r.mode]=Math.max(arcadeBest(r.mode),r.score);store()};
function extraIntro(type){
 const e=type==='e',mode=e?(hear?'listenRelay':'readRelay'):'floristRush';
 dialog('challenge',`<div class="arc-top">${I(e?'Waves':'Timer',32)}　个人最好　${arcadeBest(mode)} 分</div>
 <h2>${e?'回声接力':'打烊前一分钟'}</h2>
 <p>${e?(hear?'请按听到的顺序点石头。':'请按刚才看到的顺序点石头。'):'一分钟内，看看你能送出多少束花。'}</p>
 <details class="fold"><summary>玩法与计分</summary><p>${e?'五轮，最长五个音。错三次结束。重播后本轮得分减半。'+(hear?'开始前可点石头试听。':'拼音模式保持静音。'):'点花材或按 1、2、3 选花。配满按空格送出，退格撤回。每三单增加难度，连续正确有额外得分。'}</p><p>退出本局只保留最高分。</p></details>
 <div class="actions">${pill('close','返回','ArrowLeft')+pill('arcStart:'+type,e?'进入接力':'开始接单','Play','gold')}</div>`,'wide')
}
function stopRunMedia(){
 cancelAnimationFrame(timerRAF);clearTimeout(beatTimer);++beatSerial;stopVoice()
}
function leaveRun(){
 if(run)updateBest(run);stopRunMedia();const e=run?.type==='e';run=null;closeDialog();levelMenu(e?'e':'f')
}
function runHeader(t,sub){
 return `<header class="gamebar crafted">${signReturn('pauseRun',t,run.type==='e'?'river':'flower','暂停并返回')}<div class="arc-progress">${sub}</div>
 <div class="space"></div><div class="run-score" id="scoreLine">${I('Sparkles',21)}<b>${run.score}</b> 分　·　连击 ${run.combo}</div>${pill('pauseRun','暂停','Pause','glass')}</header>`
}
function pauseRun(info=null){
 if(!run||run.finished||run.paused||overlay)return;
 stopRunMedia();if(run.type==='f')run.ms=Math.max(0,run.end-performance.now());
 if(run.type==='e'&&run.phase==='call'){run.phase='ready';run.input=[]}
 if(run.type==='e'&&run.phase==='next'){if(run.lives===0||run.round>=5){finishRun();return}newWave()}
 run.paused=true;updateBest(run);
 dialog('paused',`<h2>已暂停</h2>${info?.detail?infoBody(info):''}<p>${run.score} 分</p>
 <div class="actions">${pill('leaveRun','结束挑战','DoorOpen')+pill('resumeRun','继续挑战','Play','blue')}</div>`,'',false)
}
function resumeRun(){
 closeDialog();run.paused=false;
 if(run.type==='f'){run.end=performance.now()+run.ms;tickRush()}
 else relayBoard()
}
function finishRun(){
 stopRunMedia();let r=run;r.finished=true;updateBest(r);const e=r.type==='e';
 dialog('arcEnd',`<div class="result-an">${an(!e||r.lives?3:0)}</div><h2>${e?(r.lives?'五轮回声都找到了':'今晚的回声'):'花店打烊了'}</h2>

 <div class="resultstats"><div><b>${r.score}</b>本局得分</div><div><b>${r.round}</b>${e?'通过轮数':'送出花束'}</div><div><b>${r.bestCombo}</b>最高连击</div></div>
 <div class="actions">${pill('leaveRun','回到关卡','Grid2x2')+pill('arcStart:'+r.type,'再玩一局','RotateCcw','blue')}</div>`,'result',false);
 if(r.score)delight($('.resultstats'),30)
}
function startRun(type){
 stopRunMedia();closeDialog();
 run={type,score:0,combo:0,bestCombo:0,round:0,lives:3,mode:type==='e'?(hear?'listenRelay':'readRelay'):'floristRush',ms:60000};
 if(type==='e'){newWave();relayBoard(true)}
 else{rushOrder();rushBoard(true);run.end=performance.now()+run.ms;tickRush()}
}
function comboScore(n){
 let r=run;r.combo++;r.bestCombo=Math.max(r.bestCombo,r.combo);r.score+=n;
 if(r.score>arcadeBest(r.mode))updateBest(r)
}
const waveBanks=[
 [['san1','shan1'],['ban1','bang1'],['ban4','pan4']],
 [['mai3','mai4'],['shan1','shang1'],['si4','shi2']],
 [['san1','san3','shan1'],['ban4','bang4','pan4'],['mai2','mai3','mai4']],
 [['san1','shan1','sang1','shang1'],['jing1','jing4','qing1','qing4'],['ba1','ba2','ba3','ba4']],
 [['san1','shan1','san3','shan3'],['ban4','pan4','bang4','pang4'],['jin1','jin4','qin2','qing4']]]
function newWave(){
 let r=run;r.group=shuffled(pick(waveBanks[r.round]));r.len=[2,3,3,4,5][r.round];r.input=[];r.phase='ready';r.replays=0;
 let seed=shuffled(seq(r.group.length));while(seed.length<r.len)seed.push(rand(r.group.length));
 r.target=shuffled(seed.slice(0,r.len));r.status='';r.wrong=false
}
function relayBoard(first=false){
 let r=run,audible=hear;
 const stage={ready:audible?'自由试听':'拼音接力',call:audible?'播放中':'纸鹤示范中',input:'顺序还原',next:r.wrong?'本轮回顾':'本轮完成'}[r.phase];
 const board=`<section class="relay-call"><div class="relay-lives">${seq(3).map(k=>'<i class="'+(k<r.lives?'red':'')+'">'+I('Heart',23)+'</i>').join('')}</div>

 <div class="relay-cells">${r.target.map((j,i)=>'<i class="'+(i<r.input.length?'got':'')+'">'+(i<r.input.length?(hear&&r.phase!=='next'?I('Check'):py(r.group[j])):r.phase==='next'?py(r.group[j]):'·')+'</i>').join('')}</div>
 </section><div class="echo-recital">${crane()}<span id="intonation">${r.phase==='ready'?'':r.phase==='call'?'…':r.phase==='input'?(r.input.length+' / '+r.len):I(r.wrong?'RotateCcw':'Check',44)}</span></div>
 <div class="relay-pads">${r.group.map((k,j)=>btn('relayPad:'+j,stoneSkin(j)+'<span>'+stoneName(k,audible)+'</span><i class="key">'+(j+1)+'</i>','pad','第 '+(j+1)+' 块石头',r.phase==='call'||r.phase==='next'?'disabled':'')).join('')}</div>
 <div class="relay-bottom">${r.phase==='ready'?pill('call','开始这一轮',audible?'Ear':'Eye','gold'):r.phase==='input'?btn('call',I('RotateCcw',25)+' 重播','pill glass','重播本轮，得分减半'):r.phase==='next'?'<span class="'+(r.wrong?'miss':'perfect')+'" role="status">'+esc(r.status)+'</span>':''}</div>`;
 if(first)screen('echoRelay',`<div class="river"></div><div id="arcHeader"></div><div id="relayBody"></div>`);
 $('#arcHeader').innerHTML=runHeader('回声接力',r.round+' / 5 轮');
 $('#relayBody').innerHTML=board;
 $('#relayBody').dataset.phase=r.phase;
 mission(stage+'　·　'+r.len+' 个音',
  (audible?'开始前可以点石头试听。':'每块石头有一个读音。')+'纸鹤示范后，按相同的顺序点石头。重播后本轮得分减半。','数字键 1–'+r.group.length+' 选石头');
 if(r.phase==='ready')cue('[data-do="call"]');
 if(r.phase==='input'&&!r.input.length)cue('.relay-pads .pad','choice')
}
function callSequence(){
 let r=run;if(!r||r.paused||!['ready','input'].includes(r.phase))return;
 if(r.phase==='input')r.replays++;
 r.input=[];r.phase='call';stopRunMedia();relayBoard();const id=beatSerial;
 function beat(i){
  if(id!==beatSerial||r.paused||r!==run||r.finished)return;
  if(i>=r.len){r.phase='input';stopVoice();relayBoard();return}
  const key=r.group[r.target[i]],tag=$('#intonation');
  tag.innerHTML=hear?I('AudioLines',41):py(key);tag.classList.add('call-note');
  const el=$$('.relay-cells i')[i];el.classList.add('current');
  if(hear)speak(key,tag);
  const ms=hear?1540:Math.max(730,970-r.round*55);
  beatTimer=setTimeout(()=>{tag.textContent='';tag.classList.remove('call-note');el.classList.remove('current');beatTimer=setTimeout(()=>beat(i+1),145)},ms)
 }
 beatTimer=setTimeout(()=>beat(0),420)
}
function relayInput(i){
 const r=run;if(!r||r.paused||!r.group[i])return;
 if(r.phase==='ready'){if(hear)speak(r.group[i],$('[data-do="relayPad:'+i+'"]'));else message(py(r.group[i])+'　·　'+syls[r.group[i]],800);return}
 if(r.phase!=='input')return;
 let ok=r.target[r.input.length]===i;
 if(!ok){
   let right=r.group[r.target[r.input.length]],guess=r.group[i];markPair(right,guess,true);
   r.lives--;r.status='第 '+(r.input.length+1)+' 个音是 '+py(right)+'，你点的是 '+py(guess)+'。';r.phase='next';r.combo=0;r.wrong=true;store();relayBoard()
 } else {
   r.input.push(i);if(hear)speak(r.group[i],null);
   if(r.input.length!==r.target.length){relayBoard();return}
   r.round++;const pts=Math.round((r.len*40+r.combo*20)*(r.replays?0.5:1));comboScore(pts);
   r.status='整串正确　＋'+pts+' 分';r.phase='next';r.wrong=false;relayBoard();delight($('.relay-cells'))
 }
 beatTimer=setTimeout(()=>{
  if(r!==run||r.paused||r.finished)return;
  if(r.lives===0||r.round>=5){finishRun();return}
  if(r.wrong){r.phase='ready';r.wrong=false;r.input=[];r.replays++}else newWave();
  relayBoard()
 },ok?1270:2520)
}

function randomRequest(index){
 const [c,d,h]=shuffled(['R','W','Y']),[a,b,k]=[c,d,h].map(x=>colors[x]);
 const bank=index<3?
 [[c+d,a+'花和'+b+'花，各一枝。'],[c+c,'两枝'+a+'花。']]:
 index<6?[[c+c+d,'两枝'+a+'花，再配一枝'+b+'花。'],[c+d+h,'三种颜色各要一枝。'],[c+d+d,a+'、'+b+'各一枝，再加一枝'+b+'花。']]:
 index<9?[[d+d+c,'不要'+k+'花。'+b+'花比'+a+'花多一枝。'],[c+d+d,'只要'+a+b+'两色，'+a+'的比'+b+'的少一枝。'],[h+h+c,'除了两枝'+k+'花，再加一枝'+a+'花。']]:
 [[c+c+c+d,'只要'+a+b+'两色，'+a+'花比'+b+'花多两枝。'],[c+d+d+h,'每种颜色来一枝，另加一枝'+b+'花。'],[c+c+h+h,'不要'+b+'花，另外两色一样多。']];
 const [goal,text]=pick(bank);return {goal,text}
}
function rushOrder(){
 let r=run;const prev=r.order?.goal;
 for(let i=0;i<10;i++){r.order=randomRequest(r.round);if(!prev||!sameRow(r.order.goal,prev))break}
 r.order.who=r.round%3;r.row='';r.feedback=''
}
function rushBoard(first=false){
 let r=run,g={mix:true,active:0,orders:[r.order],rows:[r.row]};
 if(first)screen('shopRush',`<div class="bench"></div><div id="arcHeader"></div>
 <div class="rush-clock"><div id="rushRemaining"></div></div>
 <div id="rushBody"></div>`);
 $('#arcHeader').innerHTML=runHeader('打烊前一分钟','已送出 '+r.round+' 束');
 $('#rushBody').innerHTML=`<div class="rush-wrap"><section class="rush-ticket">
 <div class="row">${cameo(r.order.who)}<div><b>${names[r.order.who]}　·　第 ${r.round+1} 单</b></div><div class="space"></div><span class="ticks" id="ticks">${Math.ceil(r.ms/1000)} s</span></div>
 <h2>${r.order.text}</h2>
 <div class="story-stock">${['R','W','Y'].map((c,i)=>btn('rushBud:'+c,'<i>'+flower(c)+'</i>'+(i+1)+'　'+colors[c]+'花','gift-choice')).join('')}</div>
 <div class="rush-actions">${pill('rushUndo','撤回','Undo2','mild',!r.row.length)}${pill('rushSubmit','送出','Gift','gold',r.row.length!==r.order.goal.length)}</div>

 </section><section class="rush-table">${bouquetHtml(g,0).replaceAll('bud:0:','rushRemove:').replaceAll('data-drag="bud"','').replaceAll('rowF:0','wantBud')}
 <div class="rush-note ${r.feedback.startsWith('这')?'miss':''}">${r.feedback||''}</div></section>`;
 mission('打烊前的订单','点花材加入花束，点花束里的花可以取下。满一束才能送出。','1、2、3 选花　·　退格撤回　·　空格送出');
 if(r.row.length===r.order.goal.length&&!r.feedback)cue('[data-do="rushSubmit"]');
 else if(!r.row.length&&!r.round)cue('.gift-choice','choice')
}
function tickRush(){
 let r=run;if(!r||r.type!=='f'||r.paused||r.finished)return;
 r.ms=Math.max(0,r.end-performance.now());
 $('#rushRemaining').style.transform='scaleX('+(r.ms/60000)+')';let sec=Math.ceil(r.ms/1000);
 if($('#ticks').textContent!==sec+' s')$('#ticks').textContent=sec+' s';
 if(!r.ms){finishRun();return}
 timerRAF=requestAnimationFrame(tickRush)
}
function rushOp(key,a){
 let r=run;if(!r||r.finished||r.paused||r.type!=='f')return;if(r.end<=performance.now())return finishRun();
 if(key==='rushBud'){if(r.row.length>=r.order.goal.length)return;r.row+=a;r.feedback=''}
 else if(key==='rushUndo'){r.row=r.row.slice(0,-1);r.feedback=''}
 else if(key==='rushRemove'){r.row=r.row.slice(0,+a)+r.row.slice((+a)+1);r.feedback=''}
 else if(key==='rushSubmit'){
  if(r.row.length<r.order.goal.length)return;
  if(sameRow(r.row,r.order.goal)){
   const earned=20*r.row.length+10*Math.min(10,r.combo);
   comboScore(earned);r.round++;rushOrder();r.feedback='送出成功　＋'+earned+' 分'
  }else {r.combo=0;r.feedback='这束花和订单不符。'}
 }
 rushBoard();if(r.feedback.startsWith('送'))delight($('.rush-note'),14)
}
function arcadeAction(act,a){
 switch(act){
  case 'arc':extraIntro(a);break;
  case 'arcStart':startRun(a);break;
  case 'leaveRun':leaveRun();break;
  case 'pauseRun':pauseRun();break;
  case 'resumeRun':resumeRun();break;
  case 'call':callSequence();break;
  case 'relayPad':relayInput(+a);break;
  case 'rushBud':case 'rushRemove':case 'rushSubmit':case 'rushUndo':rushOp(act,a);break;
  default:return false
 }
 return true
}
function arcadeKey(e){
 if(!inRun())return false;if(e.repeat)return true;
 if(run.type==='e'&&/^[1-4]$/.test(e.key)){relayInput(+e.key-1);e.preventDefault()}
 else if(run.type==='f'){
  if(/^[1-3]$/.test(e.key))rushOp('rushBud','RWY'[+e.key-1]);
  else if(e.key==='Backspace')rushOp('rushUndo');
  else if(e.key===' ')rushOp('rushSubmit');
  else return false;e.preventDefault()
 }return true
}
window.addEventListener('blur',()=>{if(inRun())pauseRun()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&inRun())pauseRun()})
