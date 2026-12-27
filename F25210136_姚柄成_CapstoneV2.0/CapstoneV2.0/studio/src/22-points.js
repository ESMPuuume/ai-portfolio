// Concrete records drive recommendations. Game actions and free writing are observations.
// Only the first unassisted answer on a different objective prompt can earn "solo".
const pointNames={
 initial:['s 与 sh','Initials s / sh'],finals:['前后鼻音','Nasal finals'],direction:['谁比谁多','Which has more?'],difference:['相差几枝','The difference'],replace:['改成与加上','Replace or add'],order:['花店的订单','Order details'],request:['追问缺少的信息','Asking for details'],borrow:['借给谁','Who lent it?'],return:['还 · hái / huán','Two readings of 还'],schedule:['车次与站台','Trains and platforms'],delay:['提前与推迟','Earlier or later?'],timing:['出发与到达','Departure and arrival'],sequence:['照片的顺序','Putting events in order'],hear:['音节听辨','Listening'],phonetic:['声母、韵母与声调','Parts of a syllable'],reply:['还书时间','Agreeing a time'],care:['安慰朋友','Supporting a friend'],detail:['故乡的小事','A detail from home'],jade:['琢磨 · 两种读音','Two readings of 琢磨'],pairs:['拼音与汉字','Writing characters'],collocate:['词语搭配','Collocations'],words:['词义与语境','Words in context'],appointment:['商量时间','Availability']
};
const validSkill=k=>typeof k==='string'&&Object.hasOwn(pointNames,k);
const skillName=k=>validSkill(k)?tr(...pointNames[k]):topic(k)?.name||tr('中文练习','Chinese practice');
function focusList(){
 const newer=L.ranked(qc()).filter(s=>validSkill(s.k)&&!timePending(s.k)).map(s=>({...s,where:'new'})),earlier=trackList().filter(s=>!timePending(s.k)).map(s=>({...s,where:'core'}));
 return [...newer,...earlier].sort((a,b)=>Math.floor(b.rank/10)-Math.floor(a.rank/10)||b.anchor.at-a.anchor.at)
}
function addPoint(k,q,src,text,a,why,out,kind='',hint=false){
 if(!validSkill(k)||!L.idOK(q))return;
 const u=qc();if(['miss','flag'].includes(out))delete u.notes['later.'+k];if(U.adapt)delete U.adapt[k];u.retired=u.retired.filter(id=>id!==k);
 const old=u.events.at(-1),next=L.remember(u,{k,q,src,text,a,why,out,kind,hint});
 if(u.events.length>500)u.events.splice(0,u.events.length-500);
 if(next!==old)changed();
 return next
}
function checkPoint(k,q,src,text,a,why,ok,hint=false,kind='objective',demonstrated=false){
 const before=qc().events.filter(e=>e.q===q);
 const repeat=before.some(e=>e.kind==='paper'||['miss','solo','repeat','guided','fix'].includes(e.out));
 const help=hint||before.at(-1)?.out==='hint';
 const out=!ok?'miss':help?'guided':before.at(-1)?.out==='miss'?'fix':repeat?'repeat':demonstrated?'practice':'solo';
 return addPoint(k,q,src,text,a,why,out,kind,help)
}
function focusCard(s){
 if(!s){
  const intro=['0','1','2'].includes(P.level),advanced=['5','6','7-9'].includes(P.level);
  return {title:intro?tr('三与山','Three and mountain'):advanced?tr('琢磨','Two meanings of 琢磨'):tr('两个“还”','Two readings of 还'),
    desc:intro?tr('sān 和 shān，开头有什么不同？','Can you hear the difference between s and sh?'):advanced?tr('“琢磨玉石”和“琢磨一下”，读法也有区别。','Does 琢磨 sound the same in both phrases?'):tr('“我还没还书。”两个“还”都读 hái 吗？','我还没还书。Do both 还 sound like hái?'),
    mood:1,route:intro?'soundUnit:0':advanced?'go:lens:jade':'go:lens:return',label:advanced?tr('词义辨析','Explore'):tr('发音练习','Explore')};
 }
 const e=s.anchor,m=s.lastWeak||e,word=skillName(s.k),cn={retry:'上次在「'+m.src+'」选了“'+slice(m.a,20)+'”。换一句试试？',inspect:'上次在「'+m.src+'」有一处值得再看看。',recheck:e?.out==='fix'?'上次你改对了。这次换一道题。':'你上次改过这道题。',once:'你已经独立答对了一道新题。',later:'你已经独立答对了 '+s.independent+' 道不同的题。',guided:'上次用过提示，换个例子再练一次。',seen:'你刚在「'+e.src+'」见过这个用法。',saved:'你把这个用法放进了生词本。'};
 return {title:word,desc:tr(cn[s.stage]||'再试一个例子。',s.independent?'You got '+s.independent+' new item(s) right without help.':'You practised this in '+m.src+'. Try another example.'),label:tr('继续练习','Practise'),mood:s.independent?3:s.lastWeak?2:0,more:s.where==='core'?'coach:'+s.k:'go:river:'+s.k,route:s.where==='core'?'reviewThis:'+s.k:'drill:'+s.k}
}
