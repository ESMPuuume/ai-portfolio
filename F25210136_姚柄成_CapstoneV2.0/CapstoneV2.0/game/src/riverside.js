'use strict';
// Placards are navigation controls. The group and the current problem never
// compete for the same heading, and the illustrated part stays clear of text.
function signReturn(action,label,kind,help='返回'){
 return btn(action,I('ChevronLeft',27)+'<strong>'+esc(label)+'</strong>'+badgeArt(kind),'return-sign wood-'+kind,help)
}
function riverLantern(){
 return '<svg class="lil-lamp" viewBox="0 0 40 48" width="27" height="33" aria-hidden="true"><path d="M12 9Q20 -6 28 9M20 37v8" stroke="#965028" stroke-width="2" fill="none"/><ellipse cx="20" cy="21" rx="17" ry="15" fill="#d45436" stroke="#974633"/><ellipse cx="20" cy="21" rx="13" ry="15" fill="#ff9961"/><ellipse cx="20" cy="21" rx="7" ry="15" fill="#ffe3a1"/><path stroke="#843a20" stroke-width="4" d="M11 6h18M12 36h16"/><path d="m17 45 3-7 4 7z" fill="#a64621"/></svg>'
}
function flowLine(){
 return '<svg class="flow-line" aria-hidden="true" viewBox="0 0 310 15" fill="none" stroke="currentColor"><path d="M1 8h113q16 0 19-5c9-8 10 9 0 6M309 8H196q-16 0-19-5c-9-8-10 9 0 6M147 8l8-5 8 5-8 5Z"/><circle cx="155" cy="8" r="2" fill="currentColor"/></svg>'
}
const ordinal=n=>'一二三四五六七八九'[n];
const chapterSeal=n=>'<span class="chapter-seal">第'+ordinal(n)+'关</span>';
function riverPass(g){
 return `<section class="river-pass" aria-label="渡河笺">
   <div class="pass-scenery print-${g.l<3?0:g.l<6?1:2}" aria-hidden="true"></div>
   <div class="pass-page">
    <header class="pass-name">${chapterSeal(g.l)}<h1>${ECHO[g.l][0]}</h1></header>
    <div class="echo-meter"></div>
    <div id="enote" aria-live="polite"></div>
    <div id="etools"></div>
   </div>
 </section>`
}
function riverProgress(g){
 if(g.l<4)return `<span class="sequence-flowers" role="img" aria-label="第 ${g.idx+1} 题，共 ${g.par} 题">${seq(g.par).map(i=>'<i class="'+(i<g.idx?'filled':i===g.idx?'now':'')+'">'+I(i<g.idx?'Check':'Flower',22)+'</i>').join('')}</span>`;
 const lamps=g.q.lights.length?'<span class="lamp-count">'+riverLantern()+g.lit.length+' / '+g.q.lights.length+'</span>':'';
 return `<span class="step-meter" title="已走 ${g.steps} 步，最短 ${g.par} 步">${I('Footprints',21)}<b>${g.steps}</b> / ${g.par}</span>${lamps}`
}
function riverTools(g){
 return craft('fly','echo',!g.selected||g.wrong)
}
function bankTools(g){
 const book=g.listen?icon('rehear','Volume2','重听两个音（R）','field-tool repeat-ear'):btn('soundsHelp',badgeArt('book'),'field-tool blue-book','拼音表');
 const back=g.l>=4&&g.trail.length>1?btn('undoE',I('Undo2',26),'field-tool undo-step','退回上一步（计一步）'):'';
 return book+back+partner('hintE',g.wrong)
}
function riverPair(g){
 // Do not identify the changing component before committing a move.
 const showPrev=!g.selected&&!!g.pair&&g.note.includes('→')&&g.l>=4;
 const [a,b]=showPrev?g.pair:[g.pos,g.selected];
 const placed=k=>k?(g.listen&&!showPrev&&!g.wrong?(echoPoints(g).findIndex(p=>p.k===k)+(g.l<4?0:1))+' 号':py(k)):'…';
 let first=placed(a),last=placed(b);
 if(g.listen&&!showPrev&&!g.wrong)first=I('Volume2',27);
 const played=showPrev||g.wrong;
 const delta=played&&b&&g.note.includes('→')?changes(a,b):[];
 const deltaLabel=delta.length?describe(a,b,delta):'';
 const label=echoTarget(g.l<4?g.q.rounds[g.idx]?.d??0:null);
 const changeText=delta.length===3?'声母、韵母和声调都变了。':delta.length===2?axes[delta[0]]+'和'+axes[delta[1]]+'都变了。':delta.length===1?(g.wrong?'换的是':'只换了')+axes[delta[0]]+'。':'';
 let note=changeText||(g.wrong?g.note:'');
 const explain=played&&note?`<div class="response-line ${g.wrong?'bad':'good'}">${I(g.wrong?'CircleX':'Check',24)}${esc(note)}</div>`:'';
 const mark=(k,txt)=>{
   if(!delta.length)return txt;
   const initial=splitSound(k)[0],word=py(k);
   const chunk=(x,i)=>delta.includes(i)?'<em class="changed">'+x+'</em>':x;
   return chunk(word.slice(0,initial.length),0)+chunk(word.slice(initial.length),1)
 };
 const pronunciation=(k,txt)=>delta.length&&delta.includes(2)?'<em class="changed">'+py(k)+'</em>':mark(k,txt);
 return `<div class="pitch-rule">${label}</div><div class="pair-shelf ${g.wrong?'no-landing':showPrev?'arrived':''}" aria-label="读音对照" title="${esc(deltaLabel)}">
 <div class="sound-piece"><b>${pronunciation(a,first)}</b></div>${I('MoveRight',32)}
 <div class="sound-piece ${b?'set':'free'}"><b>${pronunciation(b,last)}</b></div></div>
 <div class="response-wrap" role="status">${explain}</div>`
}
function riverPaths(g){
 if(g.l!==4)return [];
 // Derive both branches from the actual level. Only show after the win.
 const q=g.q,branches=q.nodes.filter(k=>changes(q.start,k).length===1)
 .map(k=>[q.start,k,...(echoPlan(q,k,[])||[])]).filter(path=>path.at(-1)===q.goal&&path.length===q.par+1);
 const via=g.trail[g.trail.length-3];branches.sort((x,y)=>Number(y[1]===via)-Number(x[1]===via));
 if(branches.length!==2||branches[0][2]!==branches[1][2])return [];
 return branches
}
function riverLesson(g){
 const branches=riverPaths(g);if(branches.length!==2)return '';const q=g.q;
 const [a,b]=branches,secondFirst=changes(q.start,b[1])[0];
 const part=k=>'<b>'+py(k)+'</b>';
 const fork=(k,i)=>'<div class="fork-way"><small>先换'+axes[i]+'</small>'+part(k)+'</div>';
 return `<div class="fork-lesson">
  <div class="fork-caption"><span><ruby>殊<rt>shū</rt>途<rt>tú</rt>同<rt>tóng</rt>归<rt>guī</rt></ruby></span></div>
  <div class="fork-path">${part(q.start)}
  <svg viewBox="0 0 40 86"><path d="M0 43C18 43 16 5 40 5M0 43C18 43 16 81 40 81"/></svg>
  <div>${fork(a[1],changes(q.start,a[1])[0])+fork(b[1],secondFirst)}</div>
  <svg viewBox="0 0 40 86"><path d="M0 5C24 5 18 43 40 43M0 81C24 81 18 43 40 43"/></svg>
  ${part(a[2])}${I('MoveRight',28)}${part(q.goal)}</div>
 </div>`
}
// While held, a crane previews a pair. Only dropping on a different stone
// commits, using exactly the same rule, cost and recording code as Space.
function moveCrane(d,x,y,dest){
 if(!d.orig.isConnected||page!=='echo'||locked||overlay)return resetDrag();
 if(!d.line){
  d.origin=echoPoints(S.echo).find(p=>p.k===S.echo.pos);
  d.line=document.createElementNS('http://www.w3.org/2000/svg','path');
  d.line.setAttribute('class','drag-route');$('.route-lines').append(d.line);
  app.classList.add('dragging','carrying-crane');
  if(d.orig.hasPointerCapture?.(d.id)===false){try{d.orig.setPointerCapture(d.id)}catch{}}
 }
 d.orig.style.transform='translate('+(x-d.x)+'px,'+(y-d.y)+'px)';
 const u=d.origin;
 d.line.setAttribute('d','M'+u.x+','+u.y+' Q'+(u.x+x)/2+','+(Math.min(u.y,y)-46)+' '+x+','+y);
 if(d.dest===dest)return;
 d.dest?.classList.remove('drop-over');d.dest=dest;dest?.classList.add('drop-over');
 $('#enote').innerHTML=riverPair(dest?{...S.echo,selected:echoPoints(S.echo)[+dest.dataset.key].k,dragPreview:true,wrong:false,note:''}:S.echo)
}
function endCraneDrag(d){
 app.classList.remove('carrying-crane');d.line.remove();d.orig.style.removeProperty('transform');
 if(d.orig.hasPointerCapture?.(d.id))d.orig.releasePointerCapture(d.id);
 if(d.orig.isConnected&&page==='echo')$('#enote').innerHTML=riverPair(S.echo)
}

// The fifth stage is a wordless coda. We replay the two real shortest paths
// on the actual board. No text or solution data is mounted before reaching shore.
function settledRiver(g,play){
 const routes=riverPaths(g);
 const field=$('#stones');if(!field||!g.done||field.querySelector('.river-night'))return;
 if(!routes.length||g.l!==4){
  const lastRound=g.l<4?g.q.rounds.length-1:g.idx;
  field.innerHTML=echoBoard({...g,idx:lastRound,selected:null,wrong:false});
  field.classList.add('moored');return
 }
 const pts=echoPoints(g),atKey=k=>pts.find(p=>p.k===k);
 let board=echoBoard({...g,pos:g.q.start,selected:null,wrong:false,trail:[g.q.start]});
 const flights=routes.map((ks,j)=>{
  const positions=ks.map(atKey);
  const path=positions.map(({x,y},i)=>{
    const end=i===positions.length-1,dx=end?(j?51:-53):0,dy=end?(j?56:78):0;
    if(!i)return'M'+(x+(j?-18:16))+' '+(y-52);
    const from=positions[i-1];
    return 'Q '+((x+from.x)/2+(j?13:-13))+' '+(Math.min(from.y,y)-(j?140:96))+' '+(x+dx)+' '+(y-42-dy*.53)
  }).join(' ');
  return `<path class="airway air-${j}" d="${path}" pathLength="1" vector-effect="non-scaling-stroke"/>`
 });
 field.innerHTML=board+`<div class="river-night"><svg class="flight-map" viewBox="0 0 1440 810">${flights.join('')}</svg>${routes.map((_,j)=>'<div class="paper-flight air-'+j+'">'+crane()+'</div>').join('')}</div>`;
 field.classList.add('reunited');
 const birds=$$('.paper-flight');
 birds.forEach((bird,i)=>{
  const line=$('.airway.air-'+i);
  bird.style.offsetPath='path("'+line.getAttribute('d')+'")';
  bird.style.offsetDistance='100%';
  if(S.lowMotion||!play)return;
  const timing={delay:130+i*270,duration:2100,easing:'cubic-bezier(.23,.59,.43,1)',fill:'both'};
  bird.animate([{offsetDistance:'0%'},{offsetDistance:'100%'}],timing);
  line.animate([{strokeDashoffset:'1'},{strokeDashoffset:'0'}],timing)
 });
}
