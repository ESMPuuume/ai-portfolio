
function inspectPair(ids){
 const [a,b]=ids;
 if(a===b||!voiceKey(a)||!voiceKey(b)||!SCHOOL.sounds[a]||!SCHOOL.sounds[b])return go('voice','pairs');
 const pos=voUnits.findIndex(m=>m[3][0]===a+' '+b||m[3][0]===b+' '+a);
 if(pos>=0)return openUnit(pos);
 delete U.listening;U.acoustic=false;U.diagram=false;stopAudio();go('voice','p-'+a+'-'+b)
}
function eventPair(e){
 const ids=(e?.q||'').split('.').filter(voiceKey);
 return ids.length>=2&&ids[0]!==ids[1]?ids.slice(0,2):null
}
function currentSoundPair(){
 const k=here.key||'';
 if(/^v\d+$/.test(k)&&voUnits[+k.slice(1)])return voUnits[+k.slice(1)];
 const [l,a,b]=k.split('-');
 if(l!=='p'||!voiceKey(a)||!voiceKey(b)||a===b)return voUnits[0];
 const keys=[a,b],delta=PH.delta(a,b),q=delta.length===1?delta[0]:3;
 const original=voUnits.find(v=>v[3].includes(a+' '+b)||v[3].includes(b+' '+a));
 if(original&&q!==2){
  const set=original[3].includes(a+' '+b);
  // The mouth and airflow diagrams have a fixed left/right order. Preserve it when entering from the other sound.
  return [...original.slice(0,3),[set?a+' '+b:b+' '+a],...original.slice(4)]
 }
 const information=(t,en)=>{const bits=PH.bits(t);return delta.map(i=>i===2?(en?enTones:toneTags)[Number(bits[2])]:i===1?bits[1].replace(/[ʳᶻ]/g,''):bits[0]||(en?'No initial':'无声母')).join(' · ')};
 return [['start','end','tone','mix'][q],keys.map(id=>syllables[id][0]).join(' / '),q===2?'tone':'letter',[a+' '+b],keys.map(k=>information(k,false)),keys.map(k=>information(k,true))]
}
function voiceCompare(){
 const e=contrast(),ids=e[3][0].split(' '),graph=ids.every(id=>SCHOOL.waves[id]),isMulti=PH.delta(...ids).length>1;
 const context=lessonForPair(ids);
 const comparison=U.diagram?`<div class="twoSpeech">${[0,1].map(n=>soundView(e,n)).join('')}</div>`:`<div class="compareCards">${ids.map((id,i)=>{
  const [py,han]=syllables[id];return tap('syllable:'+id,readChip(id,true)+'<b>'+py+'</b><span>'+han+'</span>'+svg('Volume2',23),'phClip','data-sound="'+id+'"')
 }).join('')}</div>`;
 return `<div class="phCompareUnit"><div class="row soundTitle"><h1>${e[1]}</h1>${item('LayoutGrid',tr('全部组合','Pairs')+svg('ChevronDown',14),'voiceMenu','muted',16)}${gap}
 <div class="phCat">${Object.entries(voTypes).map(([k,a])=>tap('soundType:'+k,tr(...a),k===e[0]?'selected':'')).join('')}</div></div>
 <div class="zyCard pairContent">${comparison}
 ${U.acoustic&&graph?'<div class="audioCaption">'+tr('单字读音 · 圆点表示音高估计，竖线表示音量。','Single syllables · estimated pitch and volume.')+'</div>':''}
 ${isMulti&&!U.diagram?'<p class="phFootNote">'+tr('这两个音有不止一处差别。','The two syllables differ in more than one way.')+'</p>':''}
 <footer class="row">${item('Volume2',tr('对比播放','Play both'),'both','btn outline small')}${item('Gauge',U.slow?.enabled?'0.75×':'1.0×','slower','muted',17)}
 ${gap}${item('Speech',U.diagram&&!U.acoustic?tr('例字','Characters'):(e[0]==='tone'?tr('单字声调','Tone shape'):tr('发音要点','Pronunciation')),'phDiagram','green',18)}
 ${graph?item('Activity',tr('录音曲线','Pitch'),'acoustic',U.acoustic?'green':'muted',17):''}
 ${btn(tr('听辨练习','Listening'),'soundTest','ArrowRight')}</footer></div>
 <div class="row phCross">${context!==null?item('MessageCircle',tr('听句子','Listen in context'),'phContext:'+context,'green',18):''}${gap}${item('Gamepad2',tr('回声小径','Echo Trail'),'go:games:echo','muted',17)}</div></div>`
}
function readChip(id,small=false){
 const ch=syllables[id]?.[1];
 if(id==='shan1')return cover('mountain','phObject');
 if(id==='san1'||id==='si4'||id==='shi2')return '<span class="phNumber">'+({san1:3,si4:4,shi2:10})[id]+'</span>';
 if(small)return '<span class="phHan">'+esc(ch)+'</span>';
 return esc(syllables[id][0])
}
on('phDiagram',()=>{U.diagram=!U.diagram||U.acoustic;U.acoustic=false;stopAudio();draw('change')});
function allUnits(){
 const last=qc().events.slice().reverse().find(e=>e.out==='miss'&&eventPair(e));
 const pair=eventPair(last);
 return `<div class="phAllPairs">${pair?'<div class="phRecent"><h2>'+tr('上次听混的音','Last contrast')+'</h2>'+tap('phCompare:'+pair.join(':'),svg('Ear',20)+pair.map(k=>syllables[k][0]).join(' / ')+svg('ArrowRight',19),'recentPair')+'</div>':''}
 ${Object.entries(voTypes).map(([k,v])=>'<section><h2>'+tr(...v)+'</h2><div>'+voUnits.map((e,n)=>e[0]===k?tap('soundUnit:'+n,'<span>'+e[1]+'</span>'+gap+svg('ChevronRight',17),'phPairLink'):'').join('')+'</div></section>').join('')}</div>`
}
function lessonForPair(ids){
 return ({'san1 shan1':3,'shi2 si4':2,'mai3 mai4':4,'tan1 tang1':5,'hai2 huan2':6})[ids.slice().sort().join(' ')]??null
}
function voiceFeedback(z){
 const target=syllables[z.token],other=syllables[z.answers[z.pick]],q=PH.delta(...z.ids);
 const good=other===target;
 const lesson=lessonForPair(z.ids);
 const names=[tr('声母','initial'),tr('韵母','ending'),tr('声调','tone')];
 const extra=q.length>1?tr('有几处差别，先分别听一次。','These syllables differ in several ways.'):tr('再听一遍，注意'+names[q[0]]+'。','Compare the '+names[q[0]]+'.');
 return `<div class="row phRetry">${!good?'<span>'+extra+'</span>':''}${gap}${item('Volume2',tr('再听这两个音','Replay pair'),'phReplay','green',17)}
 ${q.length>1&&z.ids.includes('si4')?item('Ear',tr('练习 s 和 sh','Practise s and sh'),'soundUnit:0','green',17):''}
 ${lesson!==null?btn(tr('听句子','In context'),'phContext:'+lesson,'ArrowRight','outline small'):''}</div>`
}
on('phReplay',(a,b,el)=>{const z=blindState();if(z?.out)playClips(z.ids,el,null,U.slow?.enabled ? .75 : 1)});
