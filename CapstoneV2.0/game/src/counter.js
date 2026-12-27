'use strict';
// Five stems make it possible to get the direction right and the difference wrong.
const stemCount=(s,c)=>[...s].filter(x=>c===x).length;
const countBuds=s=>Object.keys(colors).filter(k=>s.includes(k)).map(k=>(numWords[stemCount(s,k)]||'五')+'枝'+colors[k]+'花').join('、');
// A quantity left open by one customer is constrained by the other tickets.
function firstOrderConflict(g){
 const absent=g.orders.findIndex((o,i)=>[...g.rows[i]].some(c=>!o.goal.includes(c)));
 if(absent>=0)return absent;
 const unmet=g.orders.findIndex((o,i)=>[...o.goal].some(c=>!g.rows[i].includes(c)));
 if(unmet>=0)return unmet;
 return g.orders.findIndex((o,i)=>!sameRow(g.rows[i],o.goal))
}
function orderProblem(g,i){
 if(g.orders[i].text.includes('都要')&&[...g.orders[i].goal].every(c=>g.rows[i].includes(c))){
  const f=firstOrderConflict(g);if(f>=0)i=f
 }
 const o=g.orders[i],s=g.rows[i],n=names[o.who],extra=[...s].find(c=>!o.goal.includes(c));
 let info='',skill='order';
 if(extra)info=n+'不要'+colors[extra]+'花。'+(g.mix?'看看能换成什么颜色。':'这枝'+colors[extra]+'花能换给谁？');
 else if(o.text.includes('比')&&i===0){
   const [a,b]=[o.goal[0],o.goal.at(-1)],d=stemCount(s,a)-stemCount(s,b),ref=stemCount(o.goal,a)-stemCount(o.goal,b);
   const cmp=ref>0?a:b,other=ref>0?b:a;
   skill=d*ref<0?'direction':!s.includes(a)||!s.includes(b)?'order':'difference';
   info=skill==='order'?'这束要有'+colors[a]+'花，也要有'+colors[b]+'花。':
      d===0?'两种花一样多。'+n+'要哪种多一点？':g.miss<2?n+'这束，哪种花应该多一点？':n+'要的'+colors[cmp]+'花比'+colors[other]+'花多'+numWords[Math.abs(ref)]+'枝。'
 }else if(o.text.includes('都要')){
   const missing=[...o.goal].find(c=>!s.includes(c));
   info=missing?n+'还要'+colors[missing]+'花，这束里还没有。':'两种花都有了。再看看另外两张订单。'
 }
 else if(o.text.includes('各'))info=n+'说的“各一枝”，每种都得有一枝。';
 else info=n+'这束配了'+countBuds(s)+'。再看看小票上的数量。';
 note(skill,'miss',o.text,countBuds(s),info,'shop'+g.l+(g.changed?'r':''));
 return info;
}
function counterBrief(index,n=0){
 const [a,b]=[['R','W'],['Y','R'],['W','Y']][n%3], A=colors[a]+'花',B=colors[b]+'花';
 const c=[{who:0,msg:'一共五枝。'+A+'比'+B+'多一枝。',num:3,action:'direction'},
  {who:1,msg:'我也要五枝。'+B+'比'+A+'少一枝。',num:3,action:'reverse'},
  {who:2,msg:'五枝，'+A+'比'+B+'少一枝。',num:2,action:'reverse'},
  {who:2,msg:A+'好像少了点儿，能再添点儿吗？',num:3,action:'replace',clear:'把一枝'+B+'换成'+A+'。还是五枝。'}][index];
 return {...c,a,b,A,B};
}
function openCounter(newRound=false){
 closeDialog();stopVoice();locked=false;
 if(!S.counter||newRound||S.counter.done)S.counter={idx:0,row:'',miss:0,help:false,asked:false,round:S.counter?(S.counter.round+1)%3:0};
 drawCounter(true);
}
function drawCounter(first=false){
 const t=S.counter,info=counterBrief(t.idx,t.round),ask=!!info.clear&&!t.asked,s=t.row;
 const ready=s.length===5;
 const showBud=(c,i)=>btn('stemDrop:'+i,c?flower(c):I('Plus',30),'five-bud stem-spot-'+i+(c?' full':''),c?'取下'+colors[c]+'花':'空位',c?'':'disabled');
 screen('counter',`<div class="bench"></div>${head('街角花店','五枝花','home',pill('shopMenu','订单簿','BookOpen','glass'))}
 <div class="counter-scene">
 <aside class="counter-pick">${[info.a,info.b].map(c=>btn('stemTake:'+c,flower(c)+'<b>'+colors[c]+'花</b>'+I('Plus',27),'flower-pot','添一枝'+colors[c]+'花',ready||ask?'disabled':'')).join('')}</aside>
 <div class="five-bundle">${wrapPaper(S.ribbon)}${seq(5).map(i=>showBud(s[i],i)).join('')}</div>
 <div class="counter-tape">
 <header>${cameo(info.who)}<b>${names[info.who]}</b><span class="space"></span><small>${two(t.idx+1)} / 04</small></header>
 <p>${(info.clear&&t.asked?info.clear:info.msg).replace('。','。\n')}</p>
 <div class="counter-reply ${t.response?'spoken':''}" aria-live="polite">${t.response?an(1)+'<span>'+esc(t.response)+'</span>':''}</div>
 <div class="counter-footer">${ask?pill('stemAsk','问清楚','MessageCircle','gold'):craft('stemGo','shop',!ready)}</div>
 </div></div>`,first);
 mission('五枝花','点左侧的花材配花，点花束里的花可以取下。小票上的话没说全时，可以再问一问。第四张小票是林舟的改单。');
 if(ask)cue('[data-do="stemAsk"]');else if(ready&&!t.response)cue('[data-do="stemGo"]');else if(!ready)cue('.flower-pot','choice');store();
}
function inspectFive(t){
 const info=counterBrief(t.idx,t.round),amount=stemCount(t.row,info.a),want=info.num,less=want<3;
 const reversed=(amount<3)!==less;
 const out=amount===want?'ok':amount===0||amount===5?'order':info.action==='replace'?'replace':reversed?'direction':'difference';
 const most=less?info.B:info.A,least=less?info.A:info.B;
 const reason={
  ok:most+'三枝，'+least+'两枝，正好差一枝。',
  order:'这束里两种颜色都得有。',
  direction:t.miss?'这张小票上，'+most+'得多一枝。':'这两种花，哪种该多一点？',
  difference:t.miss?'一枝对一枝地排，最后应该只剩一枝。':'这里'+most+'多了三枝。再看看小票？',
  replace:'拿走一枝'+info.B+'，再补一枝'+info.A+'。'
 }[out];
 return {info,out,reason}
}
function counterAction(act,a){
 if(act==='counter'){openCounter();return true}
 if(!act.startsWith('stem')||page!=='counter'||!S.counter)return false;
 const t=S.counter,info=counterBrief(t.idx,t.round);
 if(act==='stemAgain'){openCounter(true);return true}
 if(act==='stemDesk'){toDesk('visit',{route:'review'});return true}
 if(t.done)return true;
 if(act==='stemAsk'){
  dialog('spec',`<div class="row">${cameo(2)}<h2>林舟</h2></div><p>“${info.msg}”</p><div class="choices askchoices">${['是多买一枝，还是换一枝？','还是下午来拿吗？','要不要加张卡片？'].map((label,i)=>replyBubble('stemQuestion:'+i,label)).join('')}</div><div id="questionReply" aria-live="polite"></div>`);return true
 }
 if(act==='stemQuestion'){
  note('request',a==='0'?(t.help?'guided':'practice'):'miss',info.msg,['是多买一枝，还是换一枝？','还是下午来拿吗？','要不要加张卡片？'][+a],'“再添点儿”可能是想加一枝，也可能是想换一枝。','counter.ask');
  if(a!=='0'){$('#questionReply').textContent=a==='1'?'对，五点来。':'谢谢，卡片就不用了。';t.help=true;store();return true}
  t.asked=true;t.response='';closeDialog();drawCounter();return true
 }
 if(info.clear&&!t.asked)return true;
 if(act==='stemTake'&&[info.a,info.b].includes(a)&&t.row.length<5){t.row+=a;t.response='';drawCounter();const e=$('.stem-spot-'+(t.row.length-1));if(e&&!S.lowMotion)e.animate([{translate:'-150px -65px',opacity:.15},{translate:'0 8px',opacity:1,offset:.8},{translate:'0 0'}],{duration:285});}
 else if(act==='stemDrop'&&t.row[+a]){t.row=t.row.slice(0,+a)+t.row.slice(+a+1);t.response='';drawCounter()}
 else if(act==='stemGo'&&t.row.length===5){
  const {out,reason}=inspectFive(t);
  const skill=out==='ok'?(t.idx===3?'replace':t.revisit||'difference'):out;
  note(skill,out==='ok'?(t.miss||t.help?'guided':'practice'):'miss',info.clear||info.msg,countBuds(t.row),reason,'counter.'+t.round+'.'+t.idx);
  if(out!=='ok'){t.miss++;t.revisit=out;t.response=reason;drawCounter();return true}
  if(t.idx===3){t.done=true;store();dialog('counterDone',`<div class="result-an">${an(3)}</div><h2>花束送到啦！</h2><p>“就是这个颜色。替我把花留到五点，谢谢！”</p><div class="actions">${pill('shopMenu','回花店','ArrowLeft')+pill('stemAgain','再来一组','RotateCcw','gold')+ (connected?pill('stemDesk','复习','NotebookPen','blue'):'')}</div>`,'counter-done',false);delight($('.result-an'));return true}
  if(t.idx!==2)t.row='';
  t.idx++;t.response='';t.help=false;t.miss=0;t.revisit='';drawCounter(true);delight($('.counter-tape header'),12)
 }
 return true
}
