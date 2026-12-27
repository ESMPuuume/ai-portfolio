'use strict';
const letters='ABCDEFGH';
function crane(){return `<svg class="crane" aria-hidden="true" viewBox="0 0 178 124" fill="none"><path d="M82 83 12 30 68 49 77 28 95 79 153 20 130 77 94 101Z" fill="#e9a944"/><path d="M12 30 75 45 99 92 60 78Z" fill="#fed678"/><path d="M12 30 71 56 99 92 61 72Z" fill="#fff7d2"/><path d="M59 79 8 92 93 104 126 74 154 41 165 48 149 29 109 76Z" fill="#e49c34"/><path d="M8 92 91 85 93 104Z" fill="#ffeb9d"/><path d="M86 80 149 29 126 76 93 104Z" fill="#ffde81"/><path d="M149 29 165 48 153 39 125 75Z" fill="#fff3b6"/><path d="M92 84 117 42 175 3 129 68 93 93Z" fill="#fff3ca"/><path d="M93 93 117 55 175 3 130 70Z" fill="#ffcd63"/><path d="M92 94 80 81 89 71 112 76Z" fill="#fff4bd"/></svg>`}
function echoHelp(){
 dialog('guide',`<h2>回声小径</h2>
 <div class="rule"><i>1</i><div><h3>读音变化</h3><p>前四关按路标换一个部分。比如 <em>bái → pái</em> 只换了声母，<em>bān → bāng</em> 只换了韵母。听辨时点石头就能试听，不扣分。</p></div></div>
 <div class="rule"><i>2</i><div><h3>石头与航线</h3><p>点石头选位置，点「起飞」移动。拼音模式也可以直接拖动纸鹤。第 5 关起可以自己选路，每步只换声母、韵母或声调中的一项。有灯先取灯，再到旗子。</p></div></div>
 <div class="rule"><i>3</i><div><h3>听、说、比较</h3><p>${connected?'点音节可以重听原音。过关后可到语音室比较相近的音。':'过关后可听原音、录下自己的声音对照。录音不会评分，不用麦克风也能通关。'}按数字键选石头，空格起飞，R 重听。</p></div></div>
 <div class="actions">${pill('close','知道了','Check','blue')}</div>`,'wide')
}
function startEcho(l){
 closeDialog();locked=false;const q=echoCourse(l);let pos=l<4?q.rounds[0].start:q.start;
 S.echo={l,q,pos,listen:hear,idx:0,lit:[],used:[],trail:[pos],par:q.par||q.rounds.length,steps:0,miss:0,tips:0,done:false,pair:'',note:'',wrong:false,selected:null};
 drawEcho(true);if(hear)playStone(pos)
}
function repairRoundChoices(g){
 if(!g||g.l>=4||!g.q?.rounds)return;
 for(const r of g.q.rounds){
  const candidates=PAIRS[r.d]?.find(v=>v.startsWith(r.start+' '))?.split(' ');
  if(!candidates)continue;
  const [a,answer,...spares]=candidates;
  if(!r.options.includes(answer))continue;
  r.options=r.options.map(x=>x===answer||!changes(a,x).includes(r.d)?x:spares.find(t=>!r.options.includes(t))||x);
 }
 if(g.selected&&!g.q.rounds[g.idx]?.options.includes(g.selected)){g.selected=null;g.note='';g.wrong=false}
}
function resumeEcho(){
 repairRoundChoices(S.echo);
 let g=S.echo;if(!g||g.done)return levelMenu('e');
 if(g.listen&&!hear)return dialog('resumeAudio',`<h2>继续听辨</h2><p>上次的这一关需要声音。请在方便的时候开启，或留在拼音关卡。</p><div class="actions">${pill('close','暂不开启','VolumeX')+pill('allowE','开启声音并继续','Volume2','blue')}</div>`);
 hear=g.listen;closeDialog();drawEcho(true);if(hear)playStone(g.pos)
}
// Keep the lower right corner free for the river pass. All hit areas remain within the water.
function echoPoints(g){
 if(g.l<4){
  const r=g.q.rounds[g.idx],xy=r.options.length===2?[[691,325],[686,601]]:[[533,328],[803,465],[526,613]];
  return [{k:r.start,x:205,y:476},...r.options.map((k,i)=>({k,x:xy[i][0],y:xy[i][1]}))]
 }
 const pts={
  5:[[149,487],[376,307],[392,615],[650,470],[866,334]],
  7:[[129,462],[312,286],[335,607],[497,457],[653,277],[697,595],[874,421]],
  8:[[148,530],[208,288],[370,645],[436,365],[596,559],[652,271],[829,626],[864,365]]
 };
 return g.q.nodes.map((k,i)=>({k,x:pts[g.q.nodes.length][i][0],y:pts[g.q.nodes.length][i][1]}))
}
const ripple=(id)=>'<i class="ripple" style="--delay:-'+(id*.52)+'s"></i>';
const stoneName=(k,li)=>li?I('Volume2',28):py(k);
const at=(x,y)=>'left:'+x+'px;top:'+y+'px';
function echoPtsNow(g){return echoPoints(g).slice(g.l<4?1:0)}
function echoBoard(g){
 const pts=echoPoints(g),r=g.l<4,pickables=echoPtsNow(g);
 const cur=pts.find(p=>p.k===g.pos),chosen=pts.find(p=>p.k===g.selected);
 const visited=k=>!r&&g.trail.includes(k);
 const pad=pts.map(({k,x,y},j)=>{
   const me=k===g.pos,end=k===g.q.goal,lit=g.lit.includes(k),lamp=g.q.lights?.includes(k),key=pickables.findIndex(p=>p.k===k)+1;
   const label=end?'终点':lamp?(lit?I('Check',18)+' 已取':riverLantern()+' 花灯'):'';
   return `<div class="pad-spot ${me?'me':''} ${end?'goal':''} ${visited(k)?'past':''} ${g.selected===k?'landing':''} ${g.wrong&&g.selected===k?'wrong':''} stone-artist-${j%6}" style="${at(x,y)}">${ripple(j)}
   ${btn('stone:'+j,`${stoneSkin(j)}<span>${stoneName(k,g.listen)}</span><i class="key">${me?I('Bird',17):key}</i>`,'pad',(me?'当前读音':('石头 '+key))+(g.listen?'':'　'+py(k)),'data-key="'+j+'"')}
   ${label&&!me?'<span class="pad-label '+(lit?'collected':'')+'">'+label+'</span>':''}${g.selected===k?'<span class="aim-mark">'+I(g.wrong?'X':'MapPin',18)+'</span>':''}</div>`
 }).join('');
 let route='';
 if(!r)route=g.trail.slice(-28).map(k=>pts.find(p=>p.k===k)).map(p=>p.x+','+p.y).join(' ');
 return `<svg class="route-lines" viewBox="0 0 1440 810"><polyline points="${route}" fill="none" stroke="#b7ffef" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/>${chosen?`<path d="M ${cur.x} ${cur.y} Q ${(cur.x+chosen.x)/2} ${Math.min(cur.y,chosen.y)-53} ${chosen.x} ${chosen.y}" class="jump-arc" stroke="${g.wrong?'#ffb39c':'#fff8db'}" stroke-width="4" fill="none" stroke-dasharray="8 11" />`:''}</svg>${pad}
 <button type="button" aria-label="${g.listen?'重听当前音':'纸鹤，点按查看当前音，或拖到目标石头'}" data-do="birdE" ${g.listen?'':'data-drag="crane"'} class="flying" style="${at(cur.x,cur.y)}">${crane()}</button>`
}
function echoTask(g){
 const short=g.l<4,axis=short?g.q.rounds[g.idx].d:null;
 const rule=echoTarget(axis);
 const detail=short?axisTip[axis]:'声母、韵母、声调，每次只能改变其中一项。可以走回头路。'+(g.q.lights.length?'取齐花灯再飞向终点。':'飞到红旗处就能过关。');
 mission(rule,detail+(g.listen?' 点石头试听，点纸鹤重听，选好后点「起飞」。':' 把纸鹤拖到一块石头上，或选中石头再点「起飞」。'),'数字键选石头　·　空格起飞'+(g.listen?'　·　R 重听':''));
 if(g.selected&&!g.wrong)cue('[data-do="fly"]');
 else if(!g.steps||g.wrong)cue('.pad-spot:not(.me) .pad','choice')
}
function drawEcho(first=false){
 const g=S.echo;store();
 if(first||page!=='echo'){
  const lights=seq(20).map((_,i)=>`<i class="fire" style="left:${(i*137)%978}px;top:${200+((i*113)%510)}px;animation-delay:-${i*.37}s"></i>`).join('');
  screen('echo',`<div class="river"></div>${lights}
   <header class="river-nav">${signReturn('echoMenu','回声小径','river','返回回声小径选关')}
    <nav class="dock-tools" aria-label="关卡设置">${pill('switchE',g.listen?'听辨':'拼音',g.listen?'Volume2':'Type','mode-river')+icon('resetE','RotateCcw','重玩本关','round again-river')+icon('options','Settings','设置','round opt-river')}</nav>
   </header>
   <div id="stones"></div><div id="bank"></div>${riverPass(g)}`);
 }
 scene.classList.toggle('hear-keys',!!g.listen);
 $('#stones').innerHTML=echoBoard(g);
 $('.echo-meter').innerHTML=riverProgress(g);
 $('#enote').innerHTML=riverPair(g);
 $('#bank').innerHTML=bankTools(g);
 $('#etools').innerHTML=riverTools(g);
 echoTask(g)
}
function playStone(k,cb){let idx=echoPoints(S.echo).findIndex(p=>p.k===k);speak(k,$('.pad[data-key="'+idx+'"]'),cb)}
function chooseStone(id){
 const g=S.echo;if(g.done)return;
 let p=echoPoints(g)[id];if(!p)return;
 if(p.k===g.pos){if(g.listen)playStone(g.pos);else message('当前读音　<b>'+py(g.pos)+'</b>　'+syls[g.pos],1400);return}
 if(g.selected===p.k&&g.wrong){if(g.listen)playStone(p.k);return}
 g.selected=p.k;g.note='';g.wrong=false;drawEcho();if(g.listen)playStone(p.k)
}
function markPair(a,b,miss){
 const key=[a,b].sort().join('-'),card=S.flagged[key]||{miss:0,fixed:0};
 if(miss)card.miss++;else card.fixed=Math.min(card.miss,card.fixed+1);
 if(card.miss)S.flagged[key]=card
}
function fly(dropped=false){
 const g=S.echo,a=g.pos,b=g.selected;if(!b||g.done||g.wrong)return;stopVoice();untip();
 const d=changes(a,b),r=g.l<4,axis=r?g.q.rounds[g.idx].d:null;
 const gate=b===g.q.goal&&g.lit.length<g.q.lights.length;
 if(d.length!==1||(r&&d[0]!==axis)||gate){
  g.miss++;g.wrong=true;g.note=gate?'还有花灯没取，终点暂时不能停。':
    `${py(a)} → ${py(b)}　${d.length>1?'变了'+d.length+'项（'+d.map(x=>axes[x]).join('、')+'）':'换的是'+axes[d[0]]+'，要换'+axes[axis]+'。'}`;
  if(!gate){markPair(a,b,true);
   note(g.listen?'hear':'phonetic','miss',py(a)+' → '+py(b),describe(a,b),echoTarget(r?axis:null)+'。','echo'+g.l+'.'+a+'.'+b);
  }drawEcho();if(!S.lowMotion)$('.landing .pad')?.animate([{translate:'-7px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0'}],{duration:290});return
 }
 locked=true;
 const pts=echoPoints(g),p1=pts.find(p=>p.k===a),p2=pts.find(p=>p.k===b),dx=p2.x-p1.x,dy=p2.y-p1.y;
 const arrive=()=>{
  if(page!=='echo'||S.echo!==g){locked=false;return}
  markPair(a,b,false);
  if(r||g.steps===0)note(g.listen?'hear':'phonetic',g.tips||g.miss?'guided':'practice',py(a)+' → '+py(b),describe(a,b),g.listen?'试听后选音节。':'看拼音辨别变化。','echo'+g.l+'.'+a+'.'+b);
  g.steps++;g.idx++;g.pair=[a,b];g.used.push([a,b]);if(g.used.length>65)g.used.shift();
  g.trail.push(b);g.wrong=false;g.selected=null;
  if(!r&&g.q.lights.includes(b)&&!g.lit.includes(b))g.lit.push(b);
  g.note=`${py(a)} → ${py(b)}　·　${describe(a,b)}`;
  const win=r?g.idx===g.q.rounds.length:b===g.q.goal;
  g.pos=r&&!win?g.q.rounds[g.idx].start:b;locked=false;
  if(win){
   winGame('e',g);return
  }
  drawEcho();delight($('.me .pad'),10);if(g.listen&&r)playStone(g.pos)
 };
 if(S.lowMotion||dropped)arrive();else $('.flying').animate([{transform:'none'},{transform:'translate('+dx*.56+'px,'+(dy*.52-62)+'px) rotate(-9deg) scale(1.13)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:Math.min(560,260+Math.abs(dx)/4),easing:'ease-in-out'}).onfinish=arrive
}
function hintEcho(){
 const g=S.echo,r=g.l<4,row=r?g.q.rounds[g.idx]:null;
 let k=r?row.options.find(b=>{const d=changes(g.pos,b);return d.length===1&&d[0]===row.d}):echoPlan(g.q,g.pos,g.lit)?.[0];
 if(!k)return;const n=echoPtsNow(g).findIndex(p=>p.k===k)+1;
 g.tips++;store();
 dialog('ehint',`<h2>下一步的线索</h2><div class="rule">${an(1)}<div><h3>${describe(g.pos,k)}</h3><p>${r?axisTip[row.d]:'从这里出发，还可以用 '+echoPlan(g.q,g.pos,g.lit).length+' 步靠岸。'}</p><details class="sayhint"><summary>显示石头编号</summary>${n} 号　${py(g.pos)} → ${py(k)}</details></div></div><div class="actions">${pill('close','回到河面','ArrowLeft','blue')}</div>`)
}
function undoEcho(){
 const g=S.echo;if(g.l<4||g.trail.length<2)return;
 stopVoice();g.trail.pop();g.pos=g.trail.at(-1);g.lit=g.q.lights.filter(k=>g.trail.includes(k));g.steps++;
 g.note='已退回';g.selected=null;g.wrong=false;drawEcho()
}
function restartDialog(e,modeChange=false,next=-1){
 const g=e?S.echo:S.shop;dialog('retry',`<h2>${modeChange?'切换到'+(g.listen?'拼音':'听辨')+'模式？':next>=0?'开始新关卡？':'重新开始本关？'}</h2><p>当前这一局会重新开始，已获得的星星会保留。${modeChange&&!g.listen?'切换后将播放真人读音。':''}</p><div class="actions">${pill('close','取消','X')+pill((e?'goE:':'goF:')+(next>=0?next:g.l)+(modeChange?':switch':''),modeChange?'切换模式':'确定','Check','blue')}</div>`)
}

let recorder=null,micStream=null,micTimer=0,takeUrl='',micToken=0,recordSet=[],recordIndex=0,recordReturn='';
function endCapture(){
 ++micToken;clearTimeout(micTimer);stopVoice();
 if(recorder?.state==='recording'){recorder.onstop=null;recorder.stop()}
 micStream?.getTracks().forEach(t=>t.stop());recorder=null;micStream=null;
 if(takeUrl)URL.revokeObjectURL(takeUrl);takeUrl=''
}
function showRecord(rows,from=''){
 recordSet=rows;recordIndex=0;recordReturn=from;recordDialog()
}
function recordDialog(){
 endCapture();const [a,b]=recordSet[recordIndex];
 dialog('record',`<h2>跟读对照</h2>
 <div class="sound-samples">${[a,b].map((v,j)=>btn('say:'+v,`<i>${syls[v]}</i><b>${py(v)}</b>${I('Volume2',26)}`,'saybox')).join('')}</div>
 <p class="record-instruction">${describe(a,b)}</p>
 ${connected?'<div class="actions"><button class="pill mild" data-do="phonics">'+I('AudioLines',20)+' 发音练习</button></div>':`<div class="micpanel"><div class="row">${pill('rec','录音 4 秒','Mic','blue')+pill('playRec','回听自己的声音','Play','mild',true)}</div><p id="recState" role="status"></p></div><details class="fold"><summary>录音与隐私</summary><p>录音仅供本人回听，换组或离开即清除。</p></details>`}
 <div class="actions">${recordSet.length>1?pill('prevPair','上一组','ArrowLeft','mild',recordIndex===0)+'<span>'+(recordIndex+1)+' / '+recordSet.length+'</span>'+pill('nextPair','下一组','ArrowRight','mild',recordIndex===recordSet.length-1):''}${pill('doneRec','返回','Check','blue')}</div>`,'wide');
 musicState()
}
function finishReview(){closeDialog();musicState();if(recordReturn==='win'&&S.echo?.done)showAward('e',S.echo);if(recordReturn==='book')memories()}
async function startRec(){
 if(recorder?.state==='recording'){recorder.stop();return}
 const out=$('#recState'),rec=$('[data-do=rec]'),play=$('[data-do=playRec]');
 const disable=b=>{$$('.saybox').forEach(x=>x.disabled=b);play.disabled=b||!takeUrl};
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){out.textContent='当前环境没有录音功能，可直接跟读。';return}
 endCapture();const ticket=micToken;rec.disabled=true;disable(true);out.textContent='等待麦克风权限…';
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:false,audio:true});
  if(ticket!==micToken||overlay!=='record'){s.getTracks().forEach(t=>t.stop());return}
  micStream=s;const r=recorder=new MediaRecorder(s);const chunks=[];
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  r.onstop=()=>{
   s.getTracks().forEach(t=>t.stop());clearTimeout(micTimer);if(ticket!==micToken)return;
   if(chunks.length)takeUrl=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));
   rec.innerHTML=I('Mic')+'重新录音';out.textContent=takeUrl?'录音完成。可以反复比较，离开即清除。':'未录到声音，请再试一次。';disable(false)
  };
  r.start();rec.disabled=false;rec.innerHTML=I('Square')+'结束录音';out.textContent='正在录音，请依次读出两个音。';
  micTimer=setTimeout(()=>{if(r.state==='recording')r.stop()},4000)
 }catch{if(ticket!==micToken)return;endCapture();disable(false);rec.disabled=false;out.textContent='麦克风不可用。可以听原音跟读，不影响通关。'}
}
function echoAction(act,a,b,el){
 switch(act){
 case 'echoMenu':levelMenu('e');break;
 case 'mode':hear=a==='ear';levelMenu('e');break;
 case 'resumeE':resumeEcho();break;
 case 'allowE':hear=true;resumeEcho();break;
 case 'e':if(S.echo&&!S.echo.done){if(S.echo.l===+a&&S.echo.listen===hear)resumeEcho();else restartDialog(true,false,+a)}else startEcho(+a);break;
 case 'goE':if(b==='switch')hear=!S.echo.listen;startEcho(+a);break;
 case 'switchE':restartDialog(true,true);break;
 case 'howE':echoHelp();break;
 case 'hintE':hintEcho();break;
 case 'resetE':restartDialog(true);break;
 case 'birdE':chooseStone(echoPoints(S.echo).findIndex(p=>p.k===S.echo.pos));break;
 case 'stone':chooseStone(+a);break;
 case 'fly':fly();break;
 case 'undoE':undoEcho();break;
 case 'rehear':{let g=S.echo;playStone(g.pos,()=>{if(g.selected&&page==='echo'&&!overlay)playStone(g.selected)});break}
 case 'soundsHelp':dialog('chart',`<h2>拼音变化表</h2>${[['声母','bái → pái','b 变成 p，ai 和二声不变。'],['韵母','bān → bāng','an 变成 ang，b 和一声不变。'],['声调','mǎi → mài','三声变成四声，m 和 ai 不变。']].map(([t,h,v])=>'<div class="sound-line"><b>'+t+'</b><strong>'+h+'</strong><p>'+v+'</p></div>').join('')}<div class="actions">${pill('close','返回河面','ArrowLeft','blue')}</div>`,'wide');break;
 case 'echoReview':showRecord(S.echo.used,'win');break;
 case 'practice':showRecord([a.split('-')],'book');break;
 case 'say':{const was=hear;hear=true;speak(a,el);hear=was;break}
 case 'rec':startRec();break;
 case 'playRec':if(takeUrl){stopVoice();voice=new Audio(takeUrl);voice.play().catch(()=>{if($('#recState'))$('#recState').textContent='此设备无法回放这段录音。'})}break;
 case 'phonics':toDesk('visit',{route:'voice',pair:recordSet[recordIndex]?.slice(0,2)});break;
 case 'prevPair':recordIndex--;recordDialog();break;
 case 'nextPair':recordIndex++;recordDialog();break;
 case 'doneRec':finishReview();break;
 default:return false
 }
 return true
}
