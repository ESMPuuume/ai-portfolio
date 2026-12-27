// Chapters and contrasts share the same lookup and playback code.
const PH=window.ZyPron,pron=PH.index(SCHOOL.tones),voiceKey=id=>Object.hasOwn(syllables,id)&&/^[a-z]+[1-4]$/.test(id);
const literalSample=id=>id.startsWith('phrase')?SCHOOL.dialogue[id.slice(6)]?.[1]:syllables[id]?.[0];
const toneTags=['轻声','一声','二声','三声','四声'],enTones=['Neutral','Tone 1','Tone 2','Tone 3','Tone 4'];
function audioPane(active){
 const labels=[['lessons','拼音课','Lessons'],['chart','拼音表','Pinyin chart'],['pairs','易混音','Contrast']];
 return `<nav class="phTabs" aria-label="${tr('拼音学习','Pinyin')}">${labels.map(([key,title,en])=>tap('phTab:'+key,tr(title,en),active===key?'now':'','aria-pressed="'+(active===key)+'"')).join('')}${gap}
 ${item(soundOK?'Volume2':'VolumeX',soundOK?tr('声音已开','Sound on'):tr('静音','Muted'),'sound','roomSound',17)}</nav>`
}
on('phTab',k=>{
 const dest=k==='lessons'?'l'+(U.phLesson??0):k;
 delete U.listening;delete U.phQuestion;delete U.acoustic;stopAudio();go('voice',dest)
});
const phTags={i:['声母','Initials'],f:['韵母','Finals'],w:['整体认读','Whole syllables'],t:['声调与连读','Tones & words']};
const phNote={
 '-r':['儿化','Érhuà','“儿”跟前一个音节连着读。','The r joins the preceding syllable.'],
 'ê':['ê','ê','在 ie、üe 里可以听到这个音。这里用“月”举例。','Hear the vowel in ie and üe. This example is yuè.'],
 '0':['轻声','Neutral','第二个“妈”读得轻、短。','The second ma is shorter and lighter.'],
 nihao:['你好','你好','两个三声连读，前一个通常读得像二声。','With two third tones in a row, the first usually sounds like a rising tone.'],
 yiben:['一','一','“一”在一、二、三声前读 yì，在四声前读 yí。','Before tones 1, 2 and 3, 一 is yì. Before tone 4, it is yí.'],
 buqu:['不','不','“不”在四声前读 bú。','Before tone 4, 不 is pronounced bú.']
};
const phPlay=(id,title='',mode='hearKey')=>Object.hasOwn(SCHOOL.sounds,id)?item('Volume2',title||tr('播放','Play'),'syllable:'+id,mode,20,tr('听 ','Listen to ')+(literalSample(id)||'')):'';
const phMarks=(g,t)=>g!=='t'?t:phNote[t]?tr(...phNote[t].slice(0,2)):tr(toneTags[+t],enTones[+t]);
const phId=(g,t)=>g+'.'+PH.rows[g].join(' ').split(' ').indexOf(t);
const firstOfGroup={i:'sh',f:'an',w:'zhi',t:'1'};
function phSearchInput(){
 return `<div class="phSearch" role="search">${svg('Search',20)}<input id="phQuery" maxlength="18" value="${esc(U.phSearch||'')}" spellcheck="false" placeholder="${tr('查拼音或汉字，如 sh、shān、山','Try sh, shan1, 山')}" aria-label="${tr('查拼音或汉字','Search pinyin or characters')}">${U.phSearch?item('X','','phClear','closeSearch',17,tr('清空','Clear')):''}${tap('phFind',tr('查询','Search'))}</div>`
}
document.addEventListener('input',e=>{if(e.target.id==='phQuery')U.phSearch=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat&&['phQuery','phAnswer'].includes(e.target.id)){e.preventDefault();run(e.target.id==='phQuery'?'phFind':U.pWrite?.success?'close':'phCheck')}});
function chartGrid(g){
 const seen=new Set((qc().notes.phHeard||'').split(','));
 const sel=U.phSelection||{};
 const render=t=>tap('phChoose:'+g+':'+t,esc(phMarks(g,t))+(seen.has(phId(g,t))?'<i aria-hidden="true"></i>':''),'phonicKey '+(sel.key===g&&sel.item===t?'current ':'')+(g==='t'?'toneKey ':''),'aria-pressed="'+(sel.key===g&&sel.item===t)+'"');
 return `<section class="phGroup group-${g}"><h2>${tr(...phTags[g])}</h2><div class="readingGrid">${PH.rows[g].map((r,i)=>'<div class="soundFamily group'+i+'">'+r.split(' ').map(render).join('')+'</div>').join('')}</div></section>`
}
function soundChart(){
 const category=U.phGroup||'i';
 if(!U.phSelection)U.phSelection=pronSelection(category,firstOfGroup[category]);
 const t=Object.entries(phTags).map(([k,v])=>tap('phGroup:'+k,tr(...v),category===k?'selected':'','aria-pressed="'+(category===k)+'"')).join('');
 return `<div class="phChartHead">${phSearchInput()}<div class="phCat">${t}</div></div>
 <div class="phChartContent">${chartGrid(category)}<div class="phViewer">${showPicked(U.phSelection)}</div></div>`
}
function pronSelection(g,item){
 const ids=pron.family(g,item);return {ids,item,key:g,id:ids[0]}
}
function choosePh(g,item){
 U.phSelection=pronSelection(g,item);U.phGroup=g;U.phSearch='';stopAudio();draw('change')
}
on('phGroup',g=>{if(Object.hasOwn(phTags,g))choosePh(g,firstOfGroup[g])});
on('phChoose',choosePh);
on('phClear',()=>{delete U.phSelection;U.phSearch='';stopAudio();draw('stay');focusField('phQuery')});
on('phFind',()=>{
 const query=$('phQuery')?.value.trim();if(!query)return focusField('phQuery');
 stopAudio();const val=pron.find(query);U.phSelection={...val,id:val.ids[0]};
 if(val.key)U.phGroup=val.key;
 U.phSearch=query;draw('change')
});
function phPreviewIds(s){
 const {ids,id}=s;
 if(!s.key||ids.length<=8)return ids;
 // Start with different examples; keep the newly chosen item visible in its usual position.
 const representatives=new Map();
 for(const k of ids){
  const base=k.slice(0,-1);
  if(k===id||!representatives.has(base))representatives.set(base,k)
 }
 const options=[...representatives.values()];
 if(options.indexOf(id)>=8)options[7]=id;
 return options.slice(0,8)
}
on('phItem',id=>{
 const s=U.phSelection;
 if(!s?.ids?.includes(id))return;
 stopAudio();s.id=id;
 if(modalId==='phBank')closePanel();
 draw('change')
});
function phBankRows(){return innerHeight<565?4:innerHeight<700?5:innerHeight<790?6:innerHeight<901?7:8}
function phBankPanel(to=null){
 const s=U.phSelection;
 if(!s?.key||s.ids.length<=8)return;
 const bins=new Map();
 for(const id of s.ids){
  const key=id.slice(0,-1);
  if(!bins.has(key))bins.set(key,Array(4).fill(''));
  bins.get(key)[Number(id.at(-1))-1]=id
 }
 const keys=[...bins.keys()].sort(),limit=phBankRows(),pages=Math.ceil(keys.length/limit);
 const page=Math.max(0,Math.min(pages-1,to===null?Math.floor(keys.indexOf(s.id.slice(0,-1))/limit):to));
 const cells=keys.slice(page*limit,(page+1)*limit).map(base=>'<div class="toneRow" role="row">'+bins.get(base).map(id=>{
  if(!id)return '<span role="cell" class="phEmpty" aria-label="'+tr('未收录','Not available')+'">—</span>';
  const [pinyin,han]=syllables[id];
  return '<div role="cell">'+tap('phItem:'+id,'<strong>'+esc(pinyin)+'</strong><span>'+esc(han)+'</span>',id===s.id?'current':'','aria-pressed="'+(id===s.id)+'"')+'</div>'
 }).join('')+'</div>').join('');
 const title=phMarks(s.key,s.item)+'　'+tr('全部例音','All examples');
 const pager=pages>1?`<footer class="row phTonePages">${item('ChevronLeft',tr('上一页','Previous'),page>0?'phPage:'+(page-1):'','muted',17)}<span aria-live="polite">${page+1} / ${pages}</span>${item('',tr('下一页','Next')+svg('ChevronRight',17),page+1<pages?'phPage:'+(page+1):'','muted')}</footer>`:'';
 const body=`<div class="toneTable" role="table" aria-label="${esc(title)}" style="--nt:${Math.min(limit,keys.length)}"><div class="toneRow toneHead" role="row">${[1,2,3,4].map(i=>'<div role="columnheader">'+(zh()?toneTags:enTones)[i]+'</div>').join('')}</div>${cells}</div>${pager}`;
 if(modalId==='phBank'&&$('panel').open){
  const next=to>U.phTonePage;
  $('modalBody').innerHTML=body;
  const keys=one('.phTonePages');if(keys){
   const buttons=[...keys.querySelectorAll('button')];(buttons[next?1:0].disabled?buttons.find(t=>!t.disabled):buttons[next?1:0])?.focus({preventScroll:true})
  }
 }else modal('phBank',title,body,'wide phShortDialog');
 U.phTonePage=page;U.phToneRows=limit
}
on('phBank',()=>phBankPanel());
on('phPage',v=>{if(modalId==='phBank'&&/^\d+$/.test(v))phBankPanel(+v)});
window.addEventListener('resize',()=>{if(modalId==='phBank'&&U.phToneRows!==phBankRows())phBankPanel()});
on('phSample',(id,b,el)=>{
 const sel=U.phSelection;if(!sel||sel.id!==id||!SCHOOL.sounds[id])return;
 playClips([id],el,()=>{
  if(!sel.item||!sel.key)return;
  const name=phId(sel.key,sel.item),keys=new Set((qc().notes.phHeard||'').split(',').filter(Boolean));
  keys.add(name);qc().notes.phHeard=[...keys].join(',');changed();
  const tile=one('.phonicKey.current');if(tile&&!tile.querySelector('i'))tile.insertAdjacentHTML('beforeend','<i aria-hidden="true"></i>')
 },U.slow?.enabled ? .75 : 1)
});
function spellSide(id){
 const base=id.slice(0,-1),r=PH.bits(id)[1],keys={iu:'iou',ui:'uei',un:'uen'};
 if(['iʳ','iᶻ'].includes(r))return tr('这里的 i 和“一”里的 i 读音不同。','Here i sounds different from the i in yī.');
 if(/^[jqxy]u/.test(base))return tr('在 '+base[0]+' 后面，'+r+' 的 ü 省去两点。','After '+base[0]+', ü is written without the dots.');
 if(r==='ü'||r==='üe')return tr('n、l 后面的 ü 要写两点。','Keep the dots on ü after n and l.');
 if(/^[yw]/.test(base))return r+' → '+base;
 return keys[r]?keys[r]+' → '+r:''
}
const selectedHanzi=s=>s.han||s.word&&s.title[s.word.indexOf(s.id)]||syllables[s.id]?.[1];
function showPicked(s){
 const {id,ids,key:g,item:t}=s;
 if(!id)return `<div class="phNone">${an('',2)}<p>${tr('没有找到这个读音。','No matching recording.')}</p>${item('BookA',tr('在词典中查找','Look up in the dictionary'),'phToDict','green')}</div>`;
 const clip=id.startsWith('phrase'),phrase=clip?SCHOOL.dialogue[id.slice(6)]:null;
 const py=clip?phrase[1]:syllables[id][0],h=clip?phrase[0]:selectedHanzi(s);
 const label=g?phMarks(g,t):s.title||py,note=phNote[t];
 const sense=(PH.homographs[h]||{})[id];
 const extra=({yiben:'phraseyige',buqu:'phrasebuhui','0':'phraseendMe'})[t];
 const copy=note?tr(note[2],note[3]):clip?(id==='phrasehuar'?tr('“儿”跟前面的“花”连着读。','Read the r with huā.'):tr('这个词里的轻声读得短、轻。','The neutral syllable is light.')):sense||spellSide(id);
 const mates=clip||note?[]:pron.contrasts(id);
 const tChoices=ids.length>1?`<div class="phAlternates${g&&ids.length>8?' twoRows':''}" aria-label="${tr('其他例音','Other examples')}">${phPreviewIds(s).map(k=>tap('phItem:'+k,esc(k.startsWith('phrase')?SCHOOL.dialogue[k.slice(6)][1]:syllables[k][0])+((PH.homographs[s.han]||{})[k]?' '+PH.homographs[s.han][k]:''),k===id?'current':'' )).join('')}</div>`:'';
 const level=id==='shan1'&&h==='山'?cover('mountain','phHill'):id==='san1'&&h==='三'?'<span class="phNum">3</span>':'';
 return `<div class="shownPron"><div class="row vocalLabel"><b>${esc(label)}</b>${gap}${g&&ids.length>8?item('',tr('全部例音','All examples')+svg('ChevronDown',16),'phBank','green phBankOpen'):''}${item('Gauge',U.slow?.enabled?'0.75×':'1.0×','slower','muted',18)}</div>
 <div class="phFocus">${level}<div><strong>${esc(py)}</strong><b>${esc(h)}</b></div>
 ${SCHOOL.sounds[id]?item('Volume2','','phSample:'+id,'soundDisc',28,tr('播放例音','Play example')):tr('暂无录音','No recording')}</div>
 ${copy?'<p>'+esc(copy)+'</p>':''}${extra?phPlay(extra,SCHOOL.dialogue[extra.slice(6)][0]+'　'+SCHOOL.dialogue[extra.slice(6)][1]):''}
 ${tChoices}
 ${mates.length?'<div class="phCompare"><h3>'+tr('对比练习','Compare')+'</h3>'+mates.map(m=>tap('phCompare:'+id+':'+m,py+' / '+syllables[m][0]+svg('ChevronRight',14),'soundPartner')).join('')+'</div>':''}
 ${!clip&&!note?'<div class="row phAction">'+item('BookA',tr('查词','Dictionary'),'phToDict','muted',16)+gap+btn(tr('拼音练习','Spelling'),'phSpell:'+id,'ArrowRight','outline small')+'</div>':''}</div>`
}
on('phToDict',()=>{const q=U.phSelection;P.query=q?.han||q?.word&&q.title||syllables[q?.id]?.[1]||U.phSearch||'';U.queried=P.query;U.picked=null;go('dict')});
on('phCompare',(a,b)=>inspectPair([a,b]));
on('phSpell',id=>{
 const s=U.phSelection;if(!s||s.id!==id||!voiceKey(id))return;
 U.pWrite={id,word:selectedHanzi(s),target:syllables[id][0],fail:false,success:false};showSpelling()
});
function showSpelling(){
 const t=U.pWrite;if(!t)return;
 modal('spell',tr('拼音练习','Spelling'),`<div class="phWriting"><strong>${esc(t.word)}</strong>${phPlay(t.id,tr('听例音','Hear it'))}
 <div class="row"><input id="phAnswer" maxlength="12" aria-label="${tr('输入拼音','Enter pinyin')}" placeholder="${tr('输入拼音，可用 1–4 标声调','Pinyin with tone marks or numbers')}" autofocus autocomplete="off" value="${esc(t.answer||'')}" ${t.success?'readonly':''}>
 ${btn(t.success?tr('完成','Done'):tr('检查答案','Check'),t.success?'close':'phCheck','')}</div>
 ${t.fail||t.success?'<p class="'+(t.success?'correct':'')+'">'+esc(t.success?tr('写对了。','Correct. ')+t.target:tr('这个音写作 ','This sound is written ')+t.target+tr('，再写一次吧。','. Please try again.'))+'</p>':''}</div>`)
}
on('phCheck',()=>{
 const t=U.pWrite;if(!t||t.success||modalId!=='spell')return;
 const raw=$('phAnswer').value.trim();if(!raw)return;
 const n=raw.toLowerCase().normalize('NFC').replace(/v|u:/g,'ü').replace(/^([jqxy])ü/,'$1u');
 t.answer=raw;t.success=n===t.target||n===t.id.replace('v','ü');
 addPoint('phonetic','spell.'+t.id,'拼音练习',t.word,raw,t.target,t.success?t.fail?'fix':'practice':'miss','spelling',t.fail);
 if(!t.success)t.fail=true;
 showSpelling();$('phAnswer')?.select()
});
