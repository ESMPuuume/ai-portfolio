'use strict';
// The order on the desk belongs to the player. The large viewer is read-only,
// including pinned prints. Caption sources never expose positions mid-puzzle.
const inscriptions=[
 ['夏姐','那天只卖出去一盆花。打烊才发现，买花的人就在隔壁书店上班。'],
 ['林舟','我说没淋着。阿宁拧了一下我的袖口，水顺着她的手指淌了一路。'],
 ['阿宁','“你扶我一下！”\n“扶着呢！”\n“我是说花。”'],
 ['林舟','我才喊到“二”，它就替我按了。'],
 ['阿宁','等夏姐睡着了，我才敢问他，“你说，咱们以后会一直在这儿吗？”'],
 ['夏姐','杯口磕掉一小块。她说换个方向，还能再喝好多年。']
];
const simpleNotes=['今天只卖了一盆花。是林舟买的。','我说我没事。她一看我的袖子，就笑了。','花太多了，我看不见路！','猫也想拍照。','夏姐睡着了。小声一点。','杯子坏了一点，还能用。'];
let albumView=null,lastEnding=null;
const yearName=i=>'第'+['一','二','三','四','五','六','七'][i]+'年';
function snapshotSlot(id,j,pin,held){
 const tile=btn('tile:'+j,photo(id)+'<div class="tile-cap"><span>'+(pin?I('LockKeyhole',18):'')+yearName(j)+'</span></div>',
   'memory-tile '+(held?'held':'')+(pin?' pinned':''),yearName(j)+' · '+photoNames[id],
   pin?'disabled':'data-drag="photo" data-tile="'+j+'" aria-pressed="'+held+'"');
 return '<div class="snapshot-slot">'+tile+icon('printAt:'+j,'ZoomIn','放大'+photoNames[id]+'这张照片','look-closer')+'</div>'
}
function finishedAlbum(first=false){
 dialog('photosOk',`<div class="row sorted">${seq(6).map((j)=>btn('printAt:'+j,photo(j),'sorted-print',yearName(j)+' · '+photoNames[j])).join('')}</div>
 <h2>阿宁留在相册里的信</h2><blockquote>“第一年我们说，等小苗长大了，就一定去远处看看。它长得真快啊。”</blockquote>
 <div class="actions">${pill('street','回到街上','Map')+pill('goPlace:shop','带相册去花店','Flower2','blue')}</div>`,'wide letter-found',false);
 if(first)delight($('.sorted'))
}
function viewPrint(j){
 const owner=overlay,one=page==='street'&&!!$('.rain-slip')&&!owner;
 const ids=one?[1]:page==='ending'?seq(7):page==='album'&&!story().ordered?story().tiles.slice():seq(6);
 albumView={owner,ids,j:one?0:clamp(j,0,ids.length-1),back:false,one,trigger:document.activeElement,sorted:page==='ending'||!!story()?.ordered&&!one};
 dialog('print',`<div class="print-stage">
 ${ids.length>1?icon('turnPrint:-1','ChevronLeft','上一张（←）','round leaf-prev'):''}
 <div class="hinge"></div>
 ${ids.length>1?icon('turnPrint:1','ChevronRight','下一张（→）','round leaf-next'):''}
 </div>`,'lightbox');
 paintPrint();
 $('.hinge button').focus({preventScroll:true})
}
function paintPrint(direction=0){
 const v=albumView,id=v.ids[v.j],wide=id===6,frame=lastEnding?.shot;
 const label=v.sorted?yearName(id):'';
 const [who,line]=wide?['晴川街的新朋友',lastEnding.text]:inscriptions[id];
 const level=page==='ending'?lastEnding.level:story().level;
 const note=!wide&&level===0?simpleNotes[id]:line;
 const art=wide?`<div class="final-photo"><i style="width:${100*frame.z}%;height:${100*frame.z}%;top:${-frame.y*frame.z*100}%;left:${-frame.x*frame.z*100}%"></i></div>`:photo(id);
 const node=$('.hinge');node.classList.toggle('wideframe',wide);
 node.innerHTML=btn('flipPrint',`<span class="print-stock"><span class="print-front">${art}
 <span class="print-margin">${label}<i>${I('FlipHorizontal2',26)}</i></span></span>
 <span class="print-reverse" aria-hidden="true">${pencilNote(id)}<span class="scribble">${esc(note)}</span><strong>—— ${who}</strong><i>${I('FlipHorizontal2',26)}</i></span></span>`,'flip-sheet','翻到背面（空格）');
 if(direction&&!S.lowMotion)node.animate([{opacity:.3,translate:direction*55+'px 0',rotate:direction*2.8+'deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:250,easing:'ease-out'});
 let touch;
 node.onpointerdown=e=>{if(e.isPrimary)touch=[e.clientX,e.clientY]};
 node.onpointercancel=()=>{touch=null};
 node.onpointerup=e=>{
  if(!touch)return;
  const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5&&v.ids.length>1){
   swallow=performance.now()+150;turnPrint(dx<0?1:-1)
  }
 }
}
function flipPrint(){
 const v=albumView;v.back=!v.back;
 const sheet=$('.flip-sheet');sheet.classList.toggle('to-back',v.back);
 sheet.title=v.back?'翻回正面（空格）':'翻到背面（空格）';sheet.setAttribute('aria-label',sheet.title);
 $('.print-reverse').setAttribute('aria-hidden',String(!v.back));
 $('.print-front').setAttribute('aria-hidden',String(v.back));
}
function turnPrint(step){
 const v=albumView;if(v.ids.length<2)return;v.j=(v.j+step+v.ids.length)%v.ids.length;v.back=false;
 const focused=document.activeElement.matches('.flip-sheet');paintPrint(step);if(focused)$('.flip-sheet').focus({preventScroll:true})
}
function printKey(e){
 const k=e.key;
 if(!['ArrowRight','ArrowLeft',' '].includes(k))return false;
 e.preventDefault();if(!e.repeat){if(k===' ')flipPrint();else turnPrint(k==='ArrowLeft'?-1:1)}
 return true
}
function closePrint(){
 const v=albumView;albumView=null;
 if(v.owner==='photosOk')finishedAlbum();
 else if(v.owner==='bag')bag();
 else closeDialog();
 if(v.trigger?.isConnected)v.trigger.focus({preventScroll:true})
}
function showWord(){
 if(S.story){S.story.wordHelp=true;note('return','look','我还没还给她。','hái / huán','还没，仍未完成。还给她，把东西交回去。','album.word');store()}
 dialog('lexicon',`<h2>借与还</h2><div class="borrow-lesson">
 <div><ruby>借<rt>jiè</rt></ruby>阿宁 ${I('ArrowRight')} 林舟</div>
 <div><ruby>还<rt>huán</rt></ruby>林舟 ${I('ArrowRight')} 阿宁</div>
 <p>我<ruby>还<rt>hái</rt></ruby>没<ruby>还<rt>huán</rt></ruby>给她。<br>“还没”是到现在都没有。“还给她”是把相册交回她手里。</p></div>`,'wordbook')
}

// One pencil sketch per print, drawn in the margin by a different hand.
function pencilNote(id){
 const blossom=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+Array.from({length:5},(_,i)=>'<ellipse cy="-10" rx="7" ry="11" fill="#f3abc1" transform="rotate('+i*72+')"/>').join('')+'<circle r="5" fill="#f7cf58"/></g>';
 const art=[
  '<path d="M37 61Q57 62 88 58L81 99Q62 105 43 101Z" fill="#e18d5e"/><path d="M34 57Q65 56 91 53L91 64L35 68Z" fill="#ffc682"/><path d="M61 54Q62 26 45 22M61 45Q66 23 77 29"/><path d="M57 36Q20 38 23 12Q52 12 57 36ZM63 38Q69 7 101 17Q95 41 63 38Z" fill="#89bd72"/><path d="M28 104L98 101M21 99L43 98"/>',
  '<g transform="rotate(17 60 60)"><path d="M60 11V95C60 109 37 110 39 94"/><path d="M8 65Q18 13 64 17Q105 19 114 64Q97 49 80 67Q59 49 42 66Q21 48 8 65Z" fill="#ffcd4d"/><path d="M41 63Q41 23 64 18Q82 31 80 64"/><path stroke="#528da5" d="M16 9L16 17M30 4L30 10M108 13V24M22 77v11M93 78v9M79 90v10"/></g>',
  '<path d="M27 52L68 105L86 55Z" fill="#ffdd93"/><path d="M70 98Q19 90 66 83Q106 68 71 98M70 95L54 109M69 96L91 108"/>'+blossom(39,48,1)+blossom(83,48,1.2)+blossom(62,28,1.05)+blossom(65,53,.85),
  '<path d="M18 97Q-1 79 16 51L20 20L45 35Q59 30 72 34L101 19L103 53Q118 84 89 99Z" fill="#f4aa55"/><path d="M37 56Q31 65 37 68Q40 63 37 56M81 55Q75 64 81 67Q86 63 81 55M58 76Q48 87 42 76M58 76Q63 86 73 76M50 68L65 68L58 74Z"/><path d="M41 36L49 43M57 34V48M76 35L68 45M3 71L22 76M94 74L113 68"/><path d="M0 93Q60 90 119 94"/><path d="M20 94Q28 81 39 94C40 107 19 107 20 94ZM67 94Q73 81 87 94C87 106 66 106 67 94Z" fill="#fff8d4"/>',
  '<path d="M8 11Q52 29 115 11M62 21V35M62 85V112M57 104L54 114M66 103L68 114"/><path d="M48 33C12 43 21 79 48 84L75 84C111 71 105 39 75 33Z" fill="#ff8d58"/><path d="M49 33Q28 65 49 84M75 84Q96 54 75 33M59 35V83M45 31L78 31M47 87L77 87"/><path stroke="#ba7031" d="M11 32V47M4 40H18M98 79V93M92 86H106"/>',
  '<path d="M83 48Q116 33 111 61Q105 79 82 76" stroke-width="7"/><path d="M16 36Q49 39 81 35L75 92Q49 102 24 94Z" fill="#597eb4"/><path d="M16 36Q51 25 81 35Q52 51 16 36Z" fill="#965d48"/><path d="M21 37L29 45L36 41" stroke="#fffbdc" stroke-width="4"/><g stroke="#fdedbe" fill="#fff6cd">'+seq(7).map(i=>'<ellipse cx="0" cy="-9" rx="3" ry="6" transform="translate(49 68) rotate('+i*360/7+')"/>').join('')+'</g><circle cx="49" cy="68" r="6" stroke="none" fill="#ffce56"/><path d="M33 24Q27 20 36 13M49 27Q59 20 51 11M11 100L95 98"/>',
  '<path d="M4 57L47 66L40 42L55 37L73 71L117 26L97 81L57 94Z" fill="#ffcd52"/><path d="M4 57L63 76L117 26L62 86ZM41 44L24 48L54 36Z" fill="#fff3b1"/><path d="M33 101L88 98M100 7V23M92 15H109"/>'
 ];
 return '<svg class="pencil-note" viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="#73423a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+art[id]+'</svg>'
}
