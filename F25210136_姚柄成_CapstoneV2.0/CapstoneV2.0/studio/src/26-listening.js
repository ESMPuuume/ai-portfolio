const tong=(back=false)=>`<svg class="tong" viewBox="20 20 189 126" fill="none" stroke-linejoin="round" stroke-linecap="round">
<path d="M45 59 C56 61 63 55 75 49 C111 29 154 34 187 43 M45 120 C80 136 160 139 194 108" stroke="#8f725c" stroke-width="3.6"/>
<path d="M42 57 Q48 56 55 60 L53 80 Q48 85 43 78 Z" stroke="#827366" stroke-width="2" fill="#fff"/>
<path fill="#eba291" stroke="#c96856" stroke-width="2.3" d="${back?'M105 50 C114 51 122 65 137 75 C155 85 180 80 191 98 C203 118 172 128 148 128 C111 131 84 119 82 105 C79 91 94 83 98 73 C101 65 98 53 105 50 Z':'M59 68 C69 66 79 78 102 88 C128 98 159 86 182 95 C203 111 174 128 149 128 C105 131 74 117 61 101 C52 91 53 76 59 68 Z'}"/>
<path d="${back?'M145 65C128 58 117 49 105 46C86 42 64 53 38 67':'M132 68C109 67 94 59 72 63L61 64L38 67'}" stroke="#346593" stroke-width="2.3" stroke-dasharray="2 4"/>
<path d="M44 62l-9 5 10 5" stroke="#346593" stroke-width="2.6"/>
<circle cx="${back?105:61}" cy="${back?51:68}" r="5.2" fill="#2956a3" stroke="#fff" stroke-width="1.6"/>
</svg>`;
function finalArt(back){
 return `<svg class="tong" viewBox="18 16 194 130" fill="none" stroke-linejoin="round" stroke-linecap="round">
 <path d="M45 59 C56 61 63 55 75 49 C111 29 154 34 187 43 M45 120 C80 136 160 139 194 108" stroke="#8f725c" stroke-width="3.6"/>
 <path d="M42 57 Q48 56 55 60 L53 80 Q48 85 43 78 Z" stroke="#827366" stroke-width="2" fill="#fff"/>
 <path fill="#eba291" stroke="#c96856" stroke-width="2.3" d="${back?'M61 90C85 99 107 91 123 56Q132 35 159 39C180 43 177 68 188 94C203 120 169 129 148 128C97 132 63 114 57 103Q54 90 61 90Z':'M62 56C85 49 96 72 116 78C140 86 164 87 185 96C198 115 178 126 149 128C103 131 74 117 61 101C52 91 54 65 62 56Z'}"/>
 <circle cx="${back?151:67}" cy="${back?39:55}" r="5.2" fill="#2956a3" stroke="#fff" stroke-width="1.6"/>
 </svg>`;
}

// Recording pairs are still playable in the offline edition. Pitch estimates are
// computed once from the originals. The listening card never exposes the target's trace.
const syllables={...SCHOOL.tones,...SCHOOL.clips,shen1:['shēn','身'],sheng1:['shēng','声'],pen2:['pén','盆'],peng2:['péng','朋'],hua1:['huā','花'],huan2:['huán','还'],hai2:['hái','还'],shu1:['shū','书'],ma1:['mā','妈'],ma2:['má','麻'],ma3:['mǎ','马'],ma4:['mà','骂'],qi1:['qī','七'],ji1:['jī','鸡'],pan1:['pān','攀'],qia1:['qiā','掐'],xia1:['xiā','虾'],nan2:['nán','南'],lan2:['lán','蓝'],gu1:['gū','姑'],ku1:['kū','哭'],tan1:['tān','摊'],tang1:['tāng','汤'],zhuo2:['zhuó','琢'],zuo2:['zuó','琢']};
const voUnits=[
 ['start','s / sh','ss',['san1 shan1','sa1 sha1','sang1 shang1'],['舌尖靠前','舌尖抬起，稍靠后'],['Tongue tip forward','Tongue tip up and back']],
 ['end','an / ang','ang',['shan1 shang1','ban1 bang1','tan1 tang1','san1 sang1'],['舌尖靠上齿龈','舌面后部抬起'],['Tongue tip up front','Back of tongue raised']],
 ['tone','mǎi / mài','tone',['mai3 mai4','ma3 ma4'],['第三声 · 先降后升','第四声 · 从高处落下'],['Third tone · dips','Fourth tone · falls']],
 ['start','b / p','air',['ba1 pa1','ban1 pan1'],['双唇闭合后放开，气流弱','双唇闭合后放开，气流强'],['Lips open · little air','Lips open · puff of air']],
 ['end','in / ing','ang',['qin1 qing1','jin1 jing1'],['舌尖靠上齿龈','舌面后部抬起'],['Tongue tip up front','Back of tongue raised']],
 ['start','j / q','air',['jin1 qin1','ji1 qi1'],['舌面前部抬起，气流弱','舌面前部抬起，气流强'],['Tongue raised · little air','Tongue raised · puff of air']],
 ['start','g / k','air',['gu1 ku1'],['舌面后部抬起，气流弱','舌面后部抬起，气流强'],['Back raised · little air','Back raised · puff of air']],
 ['start','n / l','letter',['nan2 lan2'],['气流从鼻腔通过','气流从舌头两侧通过'],['Air through nose','Air around tongue']],
 ['tone','mā / má','tone',['ma1 ma2'],['第一声 · 高而平','第二声 · 往上扬'],['First tone · high level','Second tone · rising']],
 ['tone','má / mǎ','tone',['ma2 ma3'],['第二声 · 往上扬','第三声 · 先降后升'],['Second tone · rising','Third tone · dips']],
 ['mix','四 / 十','letter',['si4 shi2'],['s · 第四声','sh · 第二声'],['s · tone 4','sh · tone 2']],
 ['mix','hái / huán','letter',['hai2 huan2'],['还没 · 仍然','还书 · 归还'],['not yet','return a book']],
 ['start','z / zh','letter',['zuo2 zhuo2'],['舌尖靠前','舌尖抬起，稍靠后'],['Tongue tip forward','Tongue tip up and back']],
 ['start','q / x','letter',['qia1 xia1'],['先挡住气流，再放开','气流持续通过窄缝'],['Block then release air','Let air flow continuously']],
 ['end','en / eng','ang',['shen1 sheng1','pen2 peng2'],['舌尖靠上齿龈','舌面后部抬起'],['Tongue tip up front','Back of tongue raised']]
];
const voTypes={start:['声母','Initials'],end:['韵母','Finals'],tone:['声调','Tones'],mix:['综合','Mixed']};
let voiceSession=0,voiceTimer=0,voiceFrame=0;
function silenceVoice(){
 voiceSession++;clearTimeout(voiceTimer);cancelAnimationFrame(voiceFrame);
 all('.voiceOn').forEach(b=>b.classList.remove('voiceOn'));
}
function playClips(ids,el,done=null,rate=1){
 if(!soundOK){run('sound');return}
 const sounds=ids.filter(i=>Object.hasOwn(SCHOOL.sounds,i));if(!sounds.length)return;
 stopAudio();
 const token=voiceSession,ok=guarded();
 const next=()=>{
   if(token!==voiceSession||!ok())return;
   const id=sounds.shift(),v=playing=new Audio(SCHOOL.sounds[id]);v.playbackRate=rate;v.volume=.82;v.preservesPitch=true;
   const key=one('[data-sound="'+id+'"]');el?.classList.add('voiceOn');key?.classList.add('voiceOn');
   const graph=one('.soundTrace[data-trace="'+id+'"]');
   if(graph){
    const update=()=>{if(voiceSession!==token||playing!==v||!ok())return;
      const x=100*Math.min(1,Math.max(0,(v.currentTime*1000-Number(graph.dataset.left))/(Number(graph.dataset.right)-Number(graph.dataset.left))));
      graph.style.setProperty('--sweep',x+'%');voiceFrame=requestAnimationFrame(update)
    };update()
   }
   v.onended=()=>{
    if(playing!==v||voiceSession!==token)return;
    playing=null;key?.classList.remove('voiceOn');el?.classList.remove('voiceOn');
    if(!ok())return;
    if(sounds.length)voiceTimer=setTimeout(next,230);else done?.()
   };
   const failed=()=>{if(v!==playing)return;stopAudio();say(tr('这次没能播放。请检查设备后重试。','Audio unavailable. Please check your device.'))};
   v.onerror=failed;v.play().catch(failed)
 };next()
}
on('syllable',(id,b,el)=>playClips([id],el,null,U.slow?.enabled ? .75 : 1));
const contrast=()=>currentSoundPair();
function openUnit(n){if(!voUnits[n])return;delete U.listening;U.diagram=false;U.acoustic=false;stopAudio();go('voice','v'+n)}
on('soundUnit',i=>openUnit(+i));
on('soundType',t=>openUnit(voUnits.findIndex(x=>x[0]===t)));
on('voiceMenu',()=>{
 const active=contrast()[0];
 modal('voUnits',tr('语音练习','Sounds'),`<div class="choiceSheet">${Object.entries(voTypes).map(([k,[name,en]])=>`<div><h3>${tr(name,en)}</h3><div class="voiceChoices">${voUnits.map(([t,s],n)=>k===t?tap('soundUnit:'+n,esc(s),contrast()===voUnits[n]?'on':''):'').join('')}</div></div>`).join('')}</div>`)
});
function graphSVG(id){
 const w=SCHOOL.waves[id];if(!w)return toneSketch(id);const dots=w.path.filter(x=>x[1]>24),first=dots[0][0]-30,last=dots.at(-1)[0]+30;
 const x=t=>(t-first)/(last-first)*316+2,y=f=>112-(f-85)*.31;
 const waves=w.path.filter(t=>t[0]>=first&&t[0]<=last).map(([t,r])=>`M${x(t).toFixed(2)} ${(60-r*.083).toFixed(2)}v${(r*.166).toFixed(1)}`).join('');
 const curve=w.path.filter(row=>row[2]&&row[0]>=first&&row[0]<=last).map(([t,v,f])=>`<circle cx="${x(t).toFixed(2)}" cy="${Math.max(4,Math.min(116,y(f))).toFixed(2)}" r="3.1"/>`).join('');
 return `<div class="soundTrace" data-trace="${id}" data-left="${first}" data-right="${last}"><svg viewBox="0 0 320 120" role="img" aria-label="${tr('录音的音高估计','Estimated pitch of the recording')}"><path d="M0 15h320M0 60h320M0 105h320" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="3 4"/><path d="${waves}" stroke="currentColor" opacity=".17" stroke-width="2.4"/><g fill="currentColor">${curve}</g></svg><i></i></div>`
}
function toneSketch(id){
 const d=+id.at(-1),path=['','M30 21H196','M30 60Q97 90 196 16','M30 66Q112 167 195 29','M30 18Q100 50 195 113'][d];
 return `<svg class="tonePath" viewBox="0 0 232 138"><path stroke="currentColor" stroke-opacity=".2" fill="none" stroke-dasharray="5 5" d="M13 21h206M13 66h206M13 111h206"/><path stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="7" d="${path}"/><circle fill="currentColor" cx="30" cy="${[0,21,60,66,18][d]}" r="7"/></svg>`;
}
function airSketch(hard){
 return `<svg class="tonePath airSketch" viewBox="0 0 232 138" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4"><path d="M38 17 Q44 35 58 47Q58 54 42 54L46 62M47 95Q41 102 47 112Q51 120 29 122" stroke="var(--dim)"/><path d="M39 65Q62 56 66 67M41 87Q65 91 66 80" stroke="#d57961"/><path d="${hard?'M80 67H167Q199 62 186 45Q171 31 161 51 M80 86H141Q161 88 158 104Q153 114 140 107 M89 75H198':'M77 69H112Q125 68 121 60 M79 80h21'}" stroke-width="5"/><path d="${hard?'M203 100l-13 28':'M145 58l-3 70'}" opacity=".4" stroke-width="9"/></svg>`
}
function soundView(entry,n){
 const [kind,group,type,pairs,zhLine,enLine]=entry,token=pairs[0].split(' ')[n],part=group.split(' / ')[n],py=syllables[token][0];
 const art=U.acoustic?graphSVG(token):type==='ss'?tong(n):type==='ang'?finalArt(n):type==='tone'?toneSketch(token):type==='air'?airSketch(n):`<span class="spokenHanzi">${syllables[token][1]}</span>`;
 return `<article class="speechCol" data-sound="${token}"><strong>${part}</strong><div class="articulator">${art}</div><p>${tr(zhLine[n],enLine[n])}</p>
 ${tap('syllable:'+token,svg('Volume2',24)+py,'playSpoken','aria-label="'+tr('听','Listen to')+' '+py+'"')}</article>`
}
on('acoustic',()=>{U.acoustic=!U.acoustic;U.diagram=U.acoustic;stopAudio();draw('change')});
on('slower',()=>{U.slow={enabled:!U.slow?.enabled};stopAudio();draw('change')});
on('both',(a,b,el)=>playClips(contrast()[3][0].split(' '),el,null,U.slow?.enabled ? .75 : 1));

function newSoundTry(){
 const entry=contrast(),sets=entry[3].map(x=>x.split(' '));
 const pos=here.key,name=pos.startsWith('v')?'unit'+pos.slice(1):'paired',n=qc().heard[name]||0;
 const order=sets.map((a,i)=>({pair:a,num:i}));
 const next=!!blindState()?.out,fresh=order[next?((U.listening.set||0)+1)%order.length:0],ids=fresh.pair;
 const allowed=ids.filter(id=>!qc().events.some(e=>e.q==='hear.'+id+'.'+ids[1-ids.indexOf(id)]&&['miss','solo','guided','repeat','fix'].includes(e.out)));
 const pool=allowed.length?allowed:ids;
 const token=pool[crypto.getRandomValues(new Uint8Array(1))[0]%pool.length];
 const answers=crypto.getRandomValues(new Uint8Array(1))[0]%2?ids.slice().reverse():ids.slice();
 U.listening={unit:pos,set:fresh.num,ids,token,q:'hear.'+token+'.'+ids[1-ids.indexOf(token)],answers,heard:false,plays:0,hint:false,pick:-1,out:'',name,turn:n,used:false};
 stopAudio();draw('next')
}
on('soundTest',newSoundTry);
on('demoSounds',()=>{delete U.listening;stopAudio();draw('change')});
function blindState(){return here.page==='voice'&&U.listening?.unit===here.key?U.listening:null}
on('listenOnly',(a,b,el)=>{
 const z=blindState();if(!z)return;
 playClips([z.token],el,()=>{
   if(blindState()!==z)return;
   z.heard=true;z.plays++;
   if(!z.out)draw('stay')
 },U.slow?.enabled ? .75 : 1)
});
on('listenPick',i=>{const z=blindState();if(!z||!z.heard||z.out||!z.answers[+i])return;z.pick=+i;draw('choice')});
on('listenSubmit',()=>{
 const z=blindState();if(!z||z.out||!z.heard||!z.answers[z.pick])return;
 const word=syllables[z.token],chosen=syllables[z.answers[z.pick]],yes=z.answers[z.pick]===z.token;
 const entry=contrast(),why=word[0]+'（'+word[1]+'）'+(yes?'。':'，你选了 '+chosen[0]+'（'+chosen[1]+'）。');
 const result=checkPoint('hear',z.q,'语音 · '+entry[1],'录音是 '+word[0]+'（'+word[1]+'）',chosen[0],why,yes,z.hint,'ear',z.set===0);
 qc().heard[z.name]=Math.min(999999,z.turn+1);
 z.out=result.out;z.used=true;changed();stopAudio();draw('answer')
});
function retrySound(e,ids){
 if(e.out!=='miss'||!e.q.startsWith('hear.'))return inspectPair(ids);
 const [a,b]=ids,left=syllables[a],right=syllables[b];
 if(!left||!right||!SCHOOL.sounds[a]||!SCHOOL.sounds[b])return inspectPair(ids);
 const label=left[1]!==right[1]?left[1]:PH.homographs[left[1]]?.[a];
 if(!label)return inspectPair(ids);
 const answers=crypto.getRandomValues(new Uint8Array(1))[0]%2?[b,a]:[a,b];
 stopAudio();U.diagram=false;U.acoustic=false;
 const unit='p-'+a+'-'+b;
 U.listening={unit,set:0,recall:label,played:[false,false],ids,token:a,q:e.q,answers,heard:false,plays:0,hint:false,pick:-1,out:'',name:'recall',turn:qc().heard.recall||0,used:false};
 go('voice',unit)
}
on('retryPlay',(i,k,el)=>{
 const z=blindState();if(!z?.recall||z.out||!z.answers[+i])return;
 playClips([z.answers[+i]],el,()=>{
  if(blindState()!==z||z.out)return;
  z.plays++;z.played[+i]=true;z.heard=z.played.every(Boolean);draw('stay')
 },U.slow?.enabled ? .75 : 1)
});
function recallTest(z){
 return `<div class="zyContent soundStudio">${zyMast(tr('听辨复习','Listen again'),item('BookOpen',tr('发音对照','Compare'),'demoSounds','muted'))}
 <div class="zyCard blindEar"><div class="row blindAsk"><span>${tr('哪个音是“'+esc(z.recall)+'”？','Which recording matches '+esc(z.recall)+'?')}</span>${gap}${item('Gauge',U.slow?.enabled?'0.75×':'1.0×','slower','muted',17)}</div>
 <div class="pairsAgain">${z.answers.map((_,i)=>tap('retryPlay:'+i,svg('Volume2',27)+'<b>'+('AB'[i])+'</b>'+(z.played[i]?svg('Check',19):''),'playRecall '+(z.played[i]?'done':''),'aria-label="'+tr('播放 ','Play ')+'AB'[i]+'"')).join('')}</div>
 <div class="trialOps">${z.answers.map((_,i)=>tap(z.heard?'listenPick:'+i:'',tr('选择 ','Choose ')+'AB'[i]+(z.pick===i?svg('CircleDot',20):''),'trialButton '+(z.pick===i?'active':''))).join('')}</div>
 <footer class="row">${z.heard?'':'<span>'+tr('请听完 A 和 B 两段录音。','Play both recordings first.')+'</span>'}${gap}${btn(tr('提交','Submit'),z.heard&&z.pick>=0?'listenSubmit':'','')}</footer></div></div>`
}
function earTest(z){
 if(z.recall&&!z.out)return recallTest(z);
 const show=z.out,good=z.answers[z.pick]===z.token,word=syllables[z.token],again=z.plays>0,unit=contrast();
 return `<div class="zyContent soundStudio">${zyMast(tr('听辨练习','Listening'),item('BookOpen',tr('发音对照','Compare'),'demoSounds','muted'))}
 <div class="zyCard blindEar"><div class="row blindAsk"><span>${tr('你听到的是哪一个音节？','Which syllable do you hear?')}</span>${gap}${item('Gauge',U.slow?.enabled?'0.75×':'1.0×','slower','muted',17)}</div>
 <div class="listenCenter">${tap('listenOnly',svg('Volume2',43)+'<span>'+tr(again?'再听一次':'播放',again?'Replay':'Play')+'</span>','playEar')}
 <div class="barsListen" aria-hidden="true">${[8,11,32,23,36,50,27,17,36,42,24,18,8,12,9,18,45,32,47,64,33,27,46,39,29,19,12,11,19,7,12,7].map((h,i)=>'<i style="--ht:'+h+'px;--idx:'+i+'"></i>').join('')}</div></div>
 <div class="trialOps">${z.answers.map((v,i)=>tap(show||!again?'':'listenPick:'+i,`<em>${'AB'[i]}</em><span>${show?esc(syllables[v][0])+'　'+syllables[v][1]:readChip(v)}</span>${gap}${show&&v===z.token?svg('CircleCheck',24):show&&i===z.pick?svg('CircleX',24):z.pick===i?svg('CircleDot',21):''}`,'trialButton '+(show&&v===z.token?'pass':show&&i===z.pick?'miss':z.pick===i?'active':''))).join('')}</div>
 ${show?`<div class="drillFeedback ${good?'pos':'slip'}">${an('',good?3:2)}<article><b>${good?tr('选对了','Correct'):tr('再听听','Try again')}</b><p>${word[0]}　${word[1]}　·　${unit[zh()?4:5][unit[3][0].split(' ').includes(z.token)?unit[3][0].split(' ').indexOf(z.token):z.ids.indexOf(z.token)]}</p></article>${gap}${z.ids.map(id=>item('Volume2',syllables[id][0],'syllable:'+id,'green',18)).join('')}</div>`:''}
 ${show?voiceFeedback(z):''}
 <footer class="row">${item('Gamepad2',tr('回声小径','Echo Trail'),'go:games:echo','muted')}${gap}
 ${show?btn(tr('再听一题','Next'),'soundTest'):btn(tr('提交','Submit'),z.heard&&z.pick>=0?'listenSubmit':'','')}</footer></div></div>`
}
