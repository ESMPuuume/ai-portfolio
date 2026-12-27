'use strict';
const photoNames=['小苗','雨伞','绣球花','橘猫','灯笼','蓝杯'];
const filmHints=[
 ['雨伞是第二张。','橘猫是第四张。','蓝杯在最后。'],
 ['还记得那棵小苗吗？第二年拍照，正好下雨。','绣球花正好在雨伞和橘猫之间。','拍到橘猫的下一年，门口挂上了灯笼。','去年，阿宁捧着那只蓝杯子。'],
 ['蓝杯比小苗晚五年。','绣球花比灯笼早两年。','拍到橘猫的下一年，店门口挂起了灯笼。','撑伞那年，我们还没遇到橘猫。']
];
const amberClues=['晴川街第一封信','花车铃铛','门前那棵树'];
const replies=['到了给我发条消息。','明年再一起拍一张吧。','蓝杯子留在窗边，等你回来。'];
const epTitles=['到站的消息','明年这个时候','窗边的蓝杯'];
const answers=[
 ['“我到了。”','到站后，阿宁发来短短三个字。隔了一会儿，屏幕上又多了一张照片。临江车站的晚霞，跟晴川街的一模一样。'],
 ['“那你也要站进来。”','阿宁把明年的今天圈在了日历上。林舟说，下次把相机架在那把旧梯子上，我们四个人，一个也不能少。'],
 ['“窗台上那朵花开了吗？”','两周后，阿宁发来一条消息。我把杯子转了半圈，让有花的那一面朝向镜头。']
];
const places={
 home:[428,336,'公寓','House',116],shop:[1033,345,'花店','Flower2',130],
 book:[355,732,'书店','BookOpen',494],stop:[1170,679,'车站','BusFront',450],
 mail:[273,355,'邮筒','Mail',160],bike:[1212,359,'单车','Bike',163],bench:[152,365,'树下','Leaf',164]
};
const roads=[
 [44,353,1397,441],[644,116,790,789],[580,342,865,476],
 [376,319,480,364],[996,320,1080,364],[601,304,821,426],
 [609,436,815,485],[173,727,728,755],[301,713,454,746],[598,712,716,767],
 [754,717,1092,751],[993,693,1144,731],[1052,663,1191,707],[1135,652,1196,688]
];
const onRoad=(x,y)=>roads.some(([u,v,r,b])=>x>=u&&x<=r&&y>=v&&y<=b);
const length2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function closestRoad(x,y){
 const p=[x,y],pts=roads.map(([u,v,r,b])=>[clamp(x,u,r),clamp(y,v,b)]);
 return pts.sort((a,b)=>length2(p,a)-length2(p,b))[0]
}
function walkLine(a,b){const n=Math.ceil(length2(a,b)/6);for(let i=1;i<n;i++){let k=i/n;if(!onRoad(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k))return false}return true}
const junctions=[[428,390],[1032,390],[709,399],[720,731],[651,742],[775,732],[1065,726],[1094,702],[1131,684],[1067,703],[1047,711],[376,742],[708,270],[720,508]];
function walkPath(a,b){
 let pts=[a,b,...junctions];if(walkLine(a,b))return [b];
 const dist=pts.map(()=>Infinity),prev=pts.map(()=>-1),done=new Set();dist[0]=0;
 for(let i=0;i<pts.length;i++){
  let best=-1;
  for(let j=0;j<pts.length;j++)if(!done.has(j)&&(best<0||dist[j]<dist[best]))best=j;
  if(best<0||!isFinite(dist[best]))break;if(best===1){let out=[b],p=prev[1];while(p>0){out.unshift(pts[p]);p=prev[p]}return out}
  done.add(best);
  for(let z=0;z<pts.length;z++)if(!done.has(z)&&walkLine(pts[best],pts[z])){
   let d=dist[best]+length2(pts[best],pts[z]);if(d<dist[z]){dist[z]=d;prev[z]=best}
  }
 }
 return []
}
let pathQueue=[],roadTarget='',lastTick=0,walkFrame=0,heldKeys=new Set(),lastNear='',walkFace='front';
const story=()=>S.story;
const words=(a,b,c)=>[a,b,c??b][story()?.level??S.style];
const nextTask=g=>!g.met?'shop':!g.album&&!g.letter?'both':!g.album?'book':!g.letter?'mail':!g.when?'stop':!g.ordered?'album':!g.gift?'shop':!g.signed?'card':!g.done?'stop':'end';
function taskTitle(g){
 return {shop:g.met?'回花店，包好送别的花':'到花店找夏姐',both:'蓝相册　·　改签留言',book:'去书店取蓝相册',mail:'去红邮筒拿留言',stop:g.when?'在车站拍第七张合照':'到车站核对见面时间',album:'整理六年的旧合照',card:'写一张送别卡',end:'查看第七张合照'}[nextTask(g)]
}
const difficulty=['短句和中文提示，三张照片待排。','阅读改签留言，整理五张照片。','推算晚点时间，独立排列六张照片。'];
function storyEntry(){
 haltWalk();closeDialog();const g=story(),has=g&&!g.done;
 screen('storyMenu',`<div class="story-art"></div><div class="story-shade"></div>
 ${head('第七张合照','第一章','home',pill('memories','纪念册','BookHeart','glass'),'howS')}
 <div class="entry-left"><span class="chapter-no">第七张合照　·　第一章</span><h1>窗外的花店</h1>
 <p>花店的墙上，挂着六个夏天的合照。<br>阿宁今天就走，还来得及拍第七张吗？</p>
 <div class="story-select">${langs.map((l,i)=>btn('style:'+i,filmSignature(i)+'<span>'+l+'</span>',S.style===i?'chosen':'',l+' · '+difficulty[i])).join('')}</div>
 ${difficultyScene(S.style)}
 <div class="row">${has?pill('continueS','继续故事','Play','gold').replace('<button ','<button title="'+esc(taskTitle(g))+'" ')+pill('beginS','重新开始','RotateCcw','glass'):pill('beginS',g?.done?'再玩一遍':'开始故事','Play','gold')+(S.ended.length?pill('endBook','片尾回忆','Images','glass'):'')}</div>
 </div>
 <div class="polaroids"><div class="print smallprint">${photo(4)}</div><div class="print mainprint">${photo(3)}</div><div class="print sideprint">${photo(5)}</div></div>`)
}
function storyHelp(){
 dialog('guide',`<h2>第七张合照　·　第一章</h2>
 <div class="rule"><i>1</i><div><h3>街区地图</h3><p>点地点牌就会自动走到门口并互动。也可以点路面、用方向键或 WASD 移动，靠近后按 E。金色菱形标出当前目标。</p></div></div>
 <div class="rule"><i>2</i><div><h3>随身包与线索</h3><p>蓝相册和改签留言可以按任意顺序取得。点上方的「随身包」能重读留言，地图上还有三段可选回忆。</p></div></div>
 <div class="rule"><i>3</i><div><h3>送别与片尾</h3><p>排照片、包花、写卡片，最后到车站取景。不用赶时间。三种告别会留下不同片尾，难度可以在街上调整。</p></div></div>
 <div class="actions">${pill('close','知道了','Check','blue')}</div>`,'wide')
}
function freshStory(){
 haltWalk();closeDialog();S.journey=((S.journey??-1)+1)%12;S.story={journey:S.journey,level:S.style,loc:[428,344],met:false,album:false,letter:false,ordered:false,when:false,gift:false,signed:false,done:false,
  row:null,time:17*60+15,tiles:null,hand:null,pile:[],tokens:[],endType:0,text:'',shot:null,hints:0,errors:0,screen:'street',photosUndo:[]};
 walkFace='front';street();
 say(-1,'晴川街 · 搬来的第一天',words('我今天刚搬来。门口有张纸条，楼下花店想请我帮个忙。','搬来的第一天，我在门缝里发现一张便签。楼下花店想找人帮半天忙。','搬来的第一天，我在门缝里发现一张便签。楼下花店想找人帮半天忙。最后一行下面画了两道线。'),[['dismiss','到街上']], '“今天有个很重要的人要出发。会按快门就行。”')
}
function continueStory(){
 let g=story();closeDialog();if(g.done)return endBook();
 if(g.level!==S.style)changeDifficulty(S.style,false);
 if(g.screen==='album'&&!g.ordered&&g.album&&g.when)return arrangement();
 if(g.screen==='schedule'&&!g.when&&g.letter)return timetable();
 if(g.screen==='bouquet'&&!g.gift&&g.ordered)return storyFlowers();
 if(g.screen==='card'&&!g.signed&&g.gift)return writeCard();
 if(g.screen==='camera'&&g.signed)return cameraPage();
 street()
}
function changeDifficulty(newLevel,paint=true){
 const g=story();S.style=+newLevel;
 if(g.level!==S.style){
  g.level=S.style;if(!g.ordered){g.tiles=null;g.photosUndo=[];g.hand=null}
  if(!g.when){g.time=17*60+15;g.row=null;g.clockHelp=false;g.lastClock=''}
 }
 store();if(paint){closeDialog();street();message('已调整到'+langs[g.level]+'模式。已完成的任务保留。')}
}
function chooseDifficulty(){
 dialog('diff',`<h2>故事难度</h2><div class="choices">${langs.map((t,i)=>btn('applyLevel:'+i,'<b>'+t+'</b>　'+difficulty[i]+I('ChevronRight'),'choice '+(i===story().level?'marked':''))).join('')}</div><p class="note">切换后，未完成的时间盘和照片排序将重新布置，已收集的物品保留。</p>`,'wide')
}
function spotGold(id,g){let t=nextTask(g);return t===id||t==='both'&&['book','mail'].includes(id)}
function street(){
 haltWalk();closeDialog();let g=story();if(!g||g.done)return storyEntry();g.screen='street';store();
 const tag=Object.entries(places).map(([k,[x,y,t,ic,y0]])=>{
  let main=spotGold(k,g),tiny=['mail','bike','bench'].includes(k);
  return btn('walk:'+k,I(ic,tiny?18:21)+'<span>'+t+'</span>'+(main?'<i class="diamond"></i>':''),'place point-'+k+(main?' quest':'')+(tiny?' tiny':''),'前往'+t,'style="'+at(x,y0)+'"')
 }).join('');
 let t=nextTask(g),taskAction=['album','card'].includes(t)?t+'Task':'taskGuide';
 let footer=t==='album'||t==='card'?'直接打开':t==='both'?'查看地点':'出发';
 screen('street',`<div class="walk-area"><div class="map"></div><div id="path-dots"></div>
 ${tag}<div id="walker" aria-label="我的角色"><i class="walk-shadow"></i><i class="avatar ${walkFace}"></i></div>
 </div>
 ${head('晴川街','第一章　窗外的花店','storyMenu',pill('diff',langs[g.level],'SlidersHorizontal','glass')+pill('bag','随身包','Backpack','glass'))}
 <div class="street-bottom">${btn('discoveries',I('Sparkles',20)+' 街角回忆　'+g.tokens.length+' / 3','street-trace')}</div>
 <div id="talk"></div>`,page!=='street');
 mission(taskTitle(g),'点地图上的地点牌可以自动前往。金色菱形标出了当前目标。街角回忆可以自由收集。','方向键或 WASD 移动　·　E 互动',taskAction,footer);
 moveAvatar(false)
}
function moveAvatar(walking){
 const el=$('#walker');if(!el)return;
 const [x,y]=story().loc;el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('moving',walking);el.classList.toggle('still',!walking);
 el.lastElementChild.className='avatar '+walkFace;const near=Object.keys(places).find(k=>length2([x,y],places[k])<49)||'';
 if(near!==lastNear||!walking){
  lastNear=near;
  for(const el of $$('.place'))el.classList.toggle('within-reach',!walking&&el.dataset.do==='walk:'+near)
 }
}
function haltWalk(){
 cancelAnimationFrame(walkFrame);walkFrame=0;lastTick=0;heldKeys.clear();pathQueue=[];roadTarget='';lastNear='';
 if($('#path-dots'))$('#path-dots').innerHTML='';
 if(page==='street'&&story())moveAvatar(false)
}
function walkTo(point,target=''){
 if(page!=='street'||overlay||$('.talkbox'))return;
 haltWalk();const g=story();pathQueue=walkPath(g.loc,point);roadTarget=target;
 if(!pathQueue.length){message('这里没有路。试试点地点牌。');return}
 const path=[g.loc,...pathQueue].map(v=>v.join(',')).join(' ');
 $('#path-dots').innerHTML=`<svg viewBox="0 0 1440 810"><polyline points="${path}" fill="none" stroke="#fffdf2" stroke-width="9" stroke-dasharray="1 22" stroke-linecap="round"/><circle cx="${point[0]}" cy="${point[1]}" r="15" fill="#ffd86990" stroke="#935722" stroke-width="3"/></svg>`;
 if(S.lowMotion){g.loc=point;pathQueue=[];finishWalk();return}
 walkFrame=requestAnimationFrame(tickWalk)
}
function finishWalk(){let id=roadTarget;haltWalk();store();if(id)interact(id)}
function roadClick(e){const p=localPoint(e);const found=Object.keys(places).find(k=>Math.abs(p.x-places[k][0])<66&&p.y>places[k][1]-92&&p.y<places[k][1]+12);if(found)walkTo(places[found].slice(0,2),found);else walkTo(closestRoad(p.x,p.y))}
function tickWalk(t){
 if(page!=='street'||overlay||$('.talkbox')){haltWalk();return}
 let g=story(),[x,y]=g.loc,dt=lastTick?Math.min(52,t-lastTick):16;
 lastTick=t;
 const down=k=>Number(heldKeys.has(k)),d=dt*.49;
 if(heldKeys.size){
  let vx=down('r')-down('l'),vy=down('d')-down('u'),len=Math.hypot(vx,vy)||1;
  if(onRoad(x+vx*d/len,y))x+=vx*d/len;if(onRoad(x,y+vy*d/len))y+=vy*d/len
 }else if(pathQueue.length){
  let [tx,ty]=pathQueue[0],dist=Math.hypot(tx-x,ty-y);
  if(dist<=d*1.36){x=tx;y=ty;pathQueue.shift()}else{x+=(tx-x)*d*1.36/dist;y+=(ty-y)*d*1.36/dist}
 }else {finishWalk();return}
 const dx=x-g.loc[0],dy=y-g.loc[1];if(Math.abs(dx)+Math.abs(dy)>.5)walkFace=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'front':'back';
 g.loc=[x,y];moveAvatar(true);walkFrame=requestAnimationFrame(tickWalk)
}
const arrows={arrowright:'r',arrowleft:'l',arrowup:'u',arrowdown:'d',a:'l',d:'r',w:'u',s:'d'};
function walkKey(e){
 let k=e.key.toLowerCase();if($('.talkbox'))return false;
 if(arrows[k]){e.preventDefault();scene.classList.add('using-keys');if(pathQueue.length)haltWalk();heldKeys.add(arrows[k]);if(!walkFrame)walkFrame=requestAnimationFrame(tickWalk);return true}
 if(k==='e'){e.preventDefault();scene.classList.add('using-keys');if(!e.repeat){if(lastNear)interact(lastNear);else message('靠近地点，或点地点牌自动前往。')}return true}return false
}
window.addEventListener('keyup',e=>{const d=arrows[e.key.toLowerCase()];if(d)heldKeys.delete(d)});
function hideTalk(){if($('#talk'))$('#talk').innerHTML='';scene.classList.remove('in-talk');$$('.pg-street>:not(#talk)').forEach(el=>el.inert=false);store()}
function say(person,speaker,body,options,extra='',mood=''){
 untip();haltWalk();if(page!=='street')street();
 scene.classList.add('in-talk');$$('.pg-street>:not(#talk)').forEach(el=>el.inert=true);
 const second=mood==='quiet'||(person===1&&(speaker==='阿宁的留言'||speaker==='阿宁'&&!story().signed))||(person===2&&!body.startsWith('谢谢'))||(person===0&&story().ordered);
 const f=person<0?'<i class="full-hero '+(speaker==='红邮筒'||speaker.includes('搬来')||speaker.includes('卡片')?'':'calm')+'"></i>':'<i class="por p'+person+(second?' calm':'')+'"></i>';
 const vocab=mood==='borrow'?icon('lexicon','BookOpen','借、还的读音和用法','round word-button'):'';
 const insert=mood==='quiet'?btn('printAt:1',photo(1)+I('ZoomIn',26),'rain-slip','放大这张合照'):'';
 const root=$('#talk');
 // Keep the stage, speaker and backdrop alive across every turn. No replay of entry scaling.
 let stage=root.querySelector('.talkbox');
 const continuing=!!stage;
 if(!stage){
  root.innerHTML='<div class="talkbox"><div class="talkfade"></div><figure class="speaker"></figure><div class="storySpeech"></div></div>';
  stage=root.firstElementChild;
 }
 const stand=stage.querySelector('figure'),slot=stage.querySelector('.storySpeech');
 const old=stand.lastElementChild;
 if(stand.dataset.frame!==f){
  stand.dataset.frame=f;
  for(const child of Array.from(stand.children))if(child!==old)child.remove();
  stand.insertAdjacentHTML('beforeend',f);
  const current=stand.lastElementChild;
  if(!S.lowMotion){
    current.animate([{opacity:0},{opacity:1}],{duration:continuing?175:230,easing:'ease-out'});
    if(old){
      old.classList.add('retiring');
      const fade=old.animate([{opacity:1},{opacity:0}],{duration:175,easing:'ease-in',fill:'forwards'});
      fade.onfinish=()=>old.remove()
    }
  }else old?.remove()
 }
 slot.innerHTML=`${insert}
 <div class="dialogue">${icon('dismiss','X','暂时离开','round quit')}${vocab}<div class="speaker-name">${speaker}</div>
 <p>${body}${extra?' '+extra:''}</p>
 <div class="talk-buttons">${options.map(([op,label])=>mood==='quiet'&&op==='accept'?craft(op,'rain'):replyBubble(op,label)).join('')}</div></div>`;
 if(continuing&&!S.lowMotion)slot.querySelector('.dialogue p').animate([{opacity:.28},{opacity:1}],{duration:155,easing:'ease-out'});
 store()
}
function taskGuide(){
 const g=story(),t=nextTask(g);
 if(t==='both'){dialog('guide',`<h2>蓝相册和改签留言</h2><p>林舟在书店等你。阿宁把改签留言夹在红邮筒旁。</p><div class="actions">${pill('goPlace:book','蓝相册','BookOpen','blue')+pill('goPlace:mail','改签留言','Mail','blue')}</div>`);return}
 if(t==='album')return arrangement();if(t==='card')return writeCard();if(places[t])walkTo(places[t].slice(0,2),t)
}

function atBook(g,retry=false){
 const phrase=words('这是阿宁的相册。你能帮我还给她吗？','这本相册是阿宁借给我的，我还没还呢。你一会儿能见到她吧？','本来想给阿宁的相册换个新封皮再还她。谁知道她今天就走，偏偏店里只剩我一个人……');
 const basic=[['borrowWrong',g.level?'我去找她拿吧。':'我去找阿宁拿。'],['borrowRight',g.level?'我给她带去吧。':'我帮你还给她。']];
 const replies=g.level===2?[['borrowRight','我替你捎过去吧。'],['watchStore','要不我替你看店？'],['holdIt','等她回来呢？']]:g.journey%2?basic.reverse():basic;
 return say(2,'林舟',retry?'相册在我这儿呢。见了阿宁，麻烦你帮我还给她。':phrase,replies,'','borrow')
}
function interact(id){
 haltWalk();let g=story(),status=nextTask(g);
 if(id==='shop'){
  if(!g.met)return say(0,'夏姐',words('阿宁是我的朋友。她今天要走了。我们每年都一起拍一张照片。','阿宁今天要去临江工作。我们三个从开花店那天起，每年拍一张合照，已经拍了六年。','阿宁收到临江的录用信了。今天就走。开店六年，我们三个年年都在这儿拍照。'),[['accept','我来帮你们拍吧。'],['askWhy','年年都拍吗？']],'还差今年这一张。');
  if(!g.album||!g.letter)return errands();
  if(!g.when)return say(0,'夏姐','别让阿宁等我们。去车站看看新时刻表吧。',[['goPlace:stop','去车站']]);
  if(!g.ordered)return say(0,'夏姐','相册淋了雨，林舟把照片取出来晾干，顺序全乱了。能帮我按年份排好吗？',[['albumTask','翻开蓝相册']]);
  if(!g.gift)return say(0,'夏姐',words('第一年那棵小苗，长出了黄色的花。','第一年那棵小苗后来长得比我还高。阿宁每次看见向日葵，就讲起开店那天。'),[['packS','为阿宁包一束花']],'我们还剩最后一张空白卡片，留给你了。');
  if(!g.signed)return writeCard();
  return say(0,'夏姐','花和卡片都齐了。我们在车站等你！',[['goPlace:stop','出发']])
 }
 if(id==='book'){
  if(!g.met)return say(2,'林舟','你是新搬来的吧？夏姐刚才在花店门口等人。',[['goPlace:shop','去花店']]);
  if(!g.album)return atBook(g);
  return say(2,'林舟','以前我总觉得，等店大一点、日子好一点再拍也不迟。现在想想，幸好我们年年都拍了。',[['dismiss','我会收好相册。']],g.ordered?'谢谢你把它们排好了。':'第一年是小苗。我们那会儿连一盆像样的花都没有。')
 }
 if(id==='mail'){
  if(!g.met)return say(-1,'红邮筒','一张小纸条夹在邮筒旁边，上面写着“给花店的帮手”。我还没去报到呢。',[['goPlace:shop','去花店报到']]);
  g.letter=true;store();return say(1,'阿宁的留言',letterText(g),[[g.album?'goPlace:stop':'goPlace:book',g.album?'去车站核对':'去书店取相册'],['dismiss','收进随身包']])
 }
 if(id==='stop'){
  if(!g.met)return say(-1,'晴川街车站','从这儿能看见对面花店的蓝白遮阳棚。',[['goPlace:shop','去花店']]);
  if(!g.letter)return say(-1,'车站公告','墙上挂着新时刻表。我还不知道阿宁改到哪一班。',[['goPlace:mail','去取阿宁的留言']]);
  if(!g.when)return timetable();
  if(!g.signed)return say(1,'阿宁',words('我等你们。花店还有事情要做。','我再在这儿坐一会儿。你们慢慢来，咱们说好 '+fmt(g.meet)+' 见。'),[['dismiss','一会儿见。']]);
  return say(1,'阿宁',words('一年一次的合照。今天也要拍。','我以为我会哭。结果看见你们跑过来，手里还攥着那本旧相册，突然又想笑。','我以为走的时候一定要说点像样的话。可你们一跑过来，我只想问，门口那棵向日葵还在吗？'),[['takeS','把相册和花递给她，举起相机。']],'')
 }
 const ev={
  home:[-1,'小公寓','搬进来时，屋里空空的。只有窗台上放着一只蓝杯，杯沿缺了一小块。','在家里休息一下'],
  bike:[1,'单车上的铃铛','车筐里压着一张便签。','“今天我骑得很慢，还是太快就到了。”'],
  bench:[-1,'树下的长椅','树干上靠得很近的三道刻痕，一年比一年高。最上面的一道，旁边还有四个小字。','“明年再量。”']
 };
 if(ev[id]){
  const [p,n,t,more]=ev[id];
  say(p,n,t,[[g.tokens.includes(id)?'dismiss':'token:'+id,g.tokens.includes(id)?'已收藏，返回街上':'收藏这段回忆']],id==='home'?'杯底写着一行字，“等你来喝茶。”':more);
  return
 }
}
function errands(){
 let g=story();
 say(0,'夏姐',words('相册在书店，留言在红邮筒旁。你先去哪儿都行。','林舟在书店等你拿蓝相册。阿宁改了车次，把留言夹在红邮筒旁了。两件事你顺路办就好。','林舟在书店里，一直往外张望。红邮筒那儿还有张纸条，阿宁临走时留下的。'),[...(!g.album?[['goPlace:book','去书店']]:[]),...(!g.letter?[['goPlace:mail','去邮筒']]:[]),['dismiss','自己逛逛']])
}
function bag(){
 const g=story();
 let items=[
 [g.album,'BookImage','蓝相册',g.ordered?'六张照片已按年份排好。':'林舟托我还给阿宁。等确认了见面时间，就能整理这六年的相片。'],
 [g.letter,'Mail','改签留言',letterText(g)],
 [g.when,'Clock3','见面时间',fmt(g.meet)+'　晴川街车站'],
 [g.gift,'Flower2','送别的花','两枝向日葵和一枝白雏菊。'],
 [g.signed,'NotebookPen','亲笔卡片',esc(g.text)]];
 dialog('bag',`<h2>随身包</h2><div class="bag-rows">${items.filter(r=>r[0]).map(([,ic,t,v])=>'<article>'+I(ic,28)+'<div><b>'+t+'</b><p>'+v+'</p></div></article>').join('')||'<p>随身包还是空的。到花店报到，林舟和阿宁有东西要交给你。</p>'}</div>
 <div class="actions">${(g.ordered?pill('printAt:0','蓝相册','Images'):'')+pill('discoveries','街角回忆','Sparkles')+pill('close','回到街上','ArrowLeft','blue')}</div>`,'wide')
}
function discoveries(){
 const g=story();
 dialog('tokens',`<h2>街角回忆　${g.tokens.length} / 3</h2><div class="bag-rows">${['home','bike','bench'].map((id,j)=>'<article>'+I(g.tokens.includes(id)?'Heart':'MapPin',25)+'<div><b>'+places[id][2]+'</b><p>'+(g.tokens.includes(id)?['杯底的字　“等你来喝茶。”','车筐里的纸条　“今天我骑得很慢，还是太快就到了。”','树上的刻痕　“明年再量。”'][j]:'还没细看。')+'</p></div><div class="space"></div>'+pill('goPlace:'+id,'前往','ArrowRight')+'</article>').join('')}</div>
`,'wide')
}
const buses=[['17:10','临江'],['17:25','南桥'],['17:40','临江'],['17:55','南桥'],['18:10','临江']];
const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+two(n%60);
// Each scenario has one intended destination. All times are multiples of five.
// Keep the selected edition in the save so changing screens never changes a ticket.
const busClock=i=>[1030,1045,1060,1075,1090][i];
function timetableCase(g){
 const l=g.when?g.timeLevel??g.level:g.level;
 const edition=g.journey??0, row=((edition+l)%3)*2;
 const delta=[10,15,5,10][edition%4];
 const signed=row===0?-1:row===4?1:edition%2?1:-1;
 const from=l?row-signed*2:row,change=signed===1?'下一班':'前一班';
 const late=l===2?15:0,actual=busClock(row)+late,meet=actual-delta;
 const lead=delta===10?'十分钟':delta===15?'十五分钟':'五分钟';
 const label=buses[from][0];
 const msg=[`我坐 ${label} 的车去临江。咱们提前${lead}在车站见。`,
 `我本来要坐 ${label} 的车去临江，现在改坐${change}了。咱们提前${lead}见。`,
 `我订了 ${label} 去临江的票，后来换成了${change}。要是晚点，咱们就按实际发车时间，提前${lead}碰头。`][l];
 return {l,row,from,lead,late,actual,meet,delta,change,msg}
}
const letterText=g=>timetableCase(g).msg;
const meetingTime=l=>timetableCase({level:l,journey:story()?.journey||0}).meet;
function timetable(){
 hideTalk();let g=story();g.screen='schedule';store();
 screen('schedule',`<div class="town-blur"></div>${head('晴川街车站','核对车次','street')}
 <div class="time-board"><section class="timetable"><div class="table-h">${I('BusFront',40)}<h2>今日班车</h2><div class="space"></div><small>计划时刻</small></div>
 <div class="bus-label"><b>发车时间</b><b>目的地</b><b>站台</b></div>
 ${buses.map(([d,t],j)=>btn('bus:'+j,`<span>${d}</span><span>${t}</span><small>${t==='临江'?'01':'02'}</small>`,'bus-row '+(g.row===j?'on':''))).join('')}
 <div class="buswarn">${I('Megaphone')} ${g.level===2?'今日发往临江的所有班车晚点一刻钟。':'今日班车按时发车。'}</div></section>
 <section class="ticket-case"><div class="ticket"><div class="row">${cameo(1)}<h2>阿宁的留言</h2></div><p>${letterText(g)}</p></div>
 <div class="meetclock">
 <div class="meeting-line"><b>阿宁坐哪一班车？</b><span class="${g.row===null?'not-set':''}">${g.row===null?'未选择':buses[g.row][0]+' → '+buses[g.row][1]}</span></div>
 <b>你们几点见面？</b>
 <div class="clock-setting">${stepKey(0)}<strong id="clockTime">${fmt(g.time)}</strong>${stepKey(1)}</div>
 ${craft('meet','time',g.row===null)}</div></section></div>`,page!=='schedule');
 mission('和阿宁约好见面时间','在时刻表上选一班车。用 −5 分和 +5 分调整见面时间，再点「确认时间」。');
 if(g.row===null)cue('.bus-row','choice');else cue('.step-time','choice')
}
function checkMeeting(){
 const g=story();if(g.row===null)return;
 const c=timetableCase(g),v=buses[g.row],t=g.time,ok=g.row===c.row;
 let skill='schedule',err='';
 if(!ok)err=v[1]!=='临江'?'这班车去南桥。阿宁要去哪儿？':c.l===0?'看看留言上写的是几点。':g.row===c.from?'这是原来的车次。她后来改了票。':'只看去临江的车，再找'+c.change+'。';
 else if(t!==c.meet){
    const ignored=c.late&&t===busClock(c.row)-c.delta;
    skill=ignored?'delay':'timing';
    err=ignored?'公告里说，临江的车要晚一刻钟。':t>=c.actual?'阿宁说“提前”，见面时车还没开。':'见面时间比实际发车早'+c.lead+'。'
 }
 const record=c.msg+(c.late?'（公告：临江班车晚点一刻钟。）':'');
 const a=v[0]+' 去'+v[1]+'，'+fmt(t)+' 见。';
 const why=(c.late?'原定 '+fmt(busClock(c.row))+'，晚点一刻钟，实际 ':'')+fmt(c.actual)+' 发车。往前推'+c.lead+'，'+fmt(c.meet)+' 见。';
 note(err?skill:(g.lastClock||'schedule'),err?'miss':g.clockHelp||g.lastClock?'guided':'practice',record,a,err||why,'train'+c.row+'v'+c.l+'.'+c.delta);
 if(err){g.lastClock=skill;g.errors++;store();message(err,3500);return}
 g.when=true;g.meet=t;g.timeLevel=g.level;g.screen='street';store();
 dialog('rightTime',`<div class="row">${an(3)}<div><h2>${fmt(g.meet)}，车站见</h2><p>${c.late?'原定 '+fmt(busClock(c.row))+'，晚点一刻钟。':''}${fmt(c.actual)} 发车，提前${c.lead}见面，刚好够拍一张合照。</p></div></div>
 <div class="actions">${pill('street','回到街上','Map')+pill(g.album?'albumTask':'goPlace:book',g.album?'整理相册':'去取相册',g.album?'BookOpen':'ArrowRight','blue')}</div>`,'wide',false)
}
function hintTime(){
 const g=story(),c=timetableCase(g);g.hints++;g.clockHelp=true;store();
 const desc=c.l?('时刻表里还有去南桥的车。去临江的'+c.change+'是哪一班？'+(c.late?'一刻钟是十五分钟。票上的时间加上晚点的时间，才是实际发车时间。':'')):('提前'+c.lead+'，就是从发车时间往前数'+c.lead+'。');
 dialog('hint',`<h2>阿宁的车票</h2><div class="rule">${an(1)}<div><p>${desc}</p></div></div><div class="actions">${pill('close','回到时刻表','ArrowLeft','blue')}</div>`)
}
const anchors=level=>[[0,2,4],[0],[]][level];
function bestPhotoChanges(tiles){let temp=tiles.slice(),n=0;for(let i=0;i<temp.length;i++){if(temp[i]!==i){let j=temp.indexOf(i);[temp[i],temp[j]]=[i,temp[i]];n++}}return n}
function photoStart(l){
 const lockedTiles=anchors(l),free=seq(6).filter(i=>!lockedTiles.includes(i));let v;
 for(let j=0;j<100;j++){
  let mix=shuffled(free);v=seq(6).map(i=>lockedTiles.includes(i)?i:mix.shift());
  if(bestPhotoChanges(v)>=[2,3,4][l])return v
 }
 return seq(6).map(i=>lockedTiles.includes(i)?i:free[(free.indexOf(i)+1)%free.length])
}
function arrangement(){
 let g=story();hideTalk();closeDialog();g.screen='album';
 if(!g.tiles){g.tiles=photoStart(g.level);g.hand=null;g.photosUndo=[]}
 store();
 const lockedTiles=anchors(g.level);
 screen('album',`<div class="album-bg"></div>${head('蓝相册','晴川街','street',pill('undoPhoto','撤回','Undo2','glass',!g.photosUndo.length))}
 <div class="album-book">
  <div class="film-left"><div class="tile-grid">${g.tiles.map((id,j)=>snapshotSlot(id,j,lockedTiles.includes(j),g.hand===j)).join('')}</div></div>
  <div class="album-spine">${seq(7).map(i=>'<i></i>').join('')}</div>
  <aside class="photo-hints"><h2>夏姐的回忆</h2><div>${filmHints[g.level].map((t,i)=>'<p><i>'+two(i+1)+'</i><span>'+t+'</span></p>').join('')}</div>
  <div class="space"></div>
  ${craft('sealPhotos','album')}</aside>
 </div>`,page!=='album');
 mission('按年份排好六张合照','夏姐在右页写下了每张照片的线索。点两张照片互换，也可以拖动。点放大镜可以看照片和背面的字。'+(g.level===2?'':'带锁的照片不能移动。'));
 if(g.hand!==null)cue('.memory-tile:not(.pinned):not(.held)','tile');
 else if(!g.photosUndo.length)cue('.memory-tile:not(.pinned)','loose')
}
function swapPhotos(a,b){
 const g=story();if(a===b||anchors(g.level).some(t=>t===a||t===b))return;
 g.photosUndo.push(g.tiles.slice());if(g.photosUndo.length>40)g.photosUndo.shift();
 [g.tiles[a],g.tiles[b]]=[g.tiles[b],g.tiles[a]];g.hand=null;arrangement();
 if(!S.lowMotion){
  const pair=[a,b].map(i=>$('[data-tile="'+i+'"]'));
  const pos=pair.map(el=>el.getBoundingClientRect()),scale=app.getBoundingClientRect().width/1440;
  pair.forEach((el,j)=>{let dx=(pos[1-j].left-pos[j].left)/scale,dy=(pos[1-j].top-pos[j].top)/scale;
   el.animate([{translate:dx+'px '+dy+'px',rotate:'3deg'},{translate:'0 0',rotate:'0deg'}],{duration:340,easing:'cubic-bezier(.22,.72,.36,1)'})})
 }
}
function clueCheck(level,tiles){
 const [seed,rain,bloom,cat,light,cup]=seq(6).map(i=>tiles.indexOf(i));
 return [[rain===1,cat===3,cup===5],[rain===seed+1,bloom===rain+1&&cat===bloom+1,light===cat+1,cup===5],[cup===seed+5,bloom===light-2,light===cat+1,rain<cat]][level]
}
function sealPhotos(){
 const g=story(),ix=clueCheck(g.level,g.tiles).indexOf(false);
 if(ix>=0){g.errors++;g.photoMiss=true;note('sequence','miss',filmHints[g.level][ix],g.tiles.map(i=>photoNames[i]).join('、'),'看看照片里的先后关系。','album'+g.level);store();$('.photo-hints p:nth-child('+(ix+1)+')').classList.add('mismatch');message('第 '+(ix+1)+' 条回忆和照片顺序不符。');return}
 note('sequence',g.photoMiss||g.photoHelp?'guided':'practice',filmHints[g.level][0],g.tiles.map(i=>photoNames[i]).join('、'),'六张照片都排好了。','album'+g.level);
 g.ordered=true;g.screen='street';g.hand=null;g.photosUndo=[];store();
 finishedAlbum(true)
}
function helpPhoto(){
 const g=story(),idx=g.tiles.findIndex((n,i)=>n!==i);if(idx<0)return message('已经排好了。可以收好相册。');
 g.hints++;g.photoHelp=true;store();
 dialog('hint',`<h2>小安的线索</h2><div class="row photo-hint">${photo(idx)}<p>「${photoNames[idx]}」拍于第 ${idx+1} 年。<br>现在它在第 ${g.tiles.indexOf(idx)+1} 格。</p></div>
 <div class="actions">${pill('close','回到相册','ArrowLeft','blue')}</div>`)
}
function storyFlowers(){
 let g=story();hideTalk();closeDialog();g.screen='bouquet';store();
 const s={mix:true,active:0,rows:[g.pile.join('')],orders:[{goal:'YYW'}]};
 const lang=words('两枝黄花，一枝白花。','三枝花，不要红的。黄花比白花多一枝。','三枝里黄、白都得有。花束只配这两色，白色别占到一半。');
 screen('bouquet',`<div class="bench"></div>${head('花店','最后一张订单','street')}
 <section class="goodbye-wrap"><div class="gift-order"><div class="row">${cameo(0)}<h2>阿宁的花束</h2></div>
 <p>${lang}</p><div class="story-stock">${['R','W','Y'].map(c=>btn('giftBud:'+c,'<i>'+flower(c)+'</i>'+colors[c]+'花','gift-choice')).join('')}</div>
 <div class="actions">${craft('packGift','shop',g.pile.length!==3,'系好丝带')}</div></div>
 <div class="gift-stage">${bouquetHtml(s,0).replaceAll('bud:0:','dropGift:').replaceAll('data-drag="bud"','').replaceAll('rowF:0','wantBud')}</div></section>`,page!=='bouquet');
 mission('阿宁的花束　·　'+g.pile.length+' / 3','点花材加入花束，点花束里的花可以取下。满三枝后就能系丝带。');
 if(g.pile.length===3)cue('[data-do="packGift"]');
 else if(!g.pile.length)cue('.gift-choice','choice')
}
function packGift(){
 let g=story();if(!sameRow(g.pile.join(''),'YYW')){g.errors++;store();message('花束和夏姐的留言不符。');return}
 g.gift=true;g.screen='street';store();delight($('.bunch'));dialog('gift',`<h2>这束花，送给阿宁</h2><p>两枝向日葵，一枝白雏菊。夏姐帮你把花上的水珠擦干，递来一张空白卡片。</p><div class="actions">${pill('street','回到街上','Map')+pill('cardTask','写一张卡片','PenLine','blue')}</div>`,'',false)
}
function writeCard(){
 hideTalk();closeDialog();let g=story();g.screen='card';store();
 screen('card',`<div class="bench"></div>${head('花店','送别卡','street')}
 <div class="writing-surface"><section class="card-left">
 <div class="card-styles">${[0,1,2].map(i=>binder(i,g.endType===i)).join('')}</div>
 </section>
 <section class="postcard"><div class="postcard-top"><h2>阿宁，</h2><i class="stamp">${photo([1,0,5][g.endType])}</i></div>
 <textarea id="writing" rows="3" maxlength="52" aria-label="给阿宁的留言" placeholder="写一句送给朋友的话…" spellcheck="false">${esc(g.draft??replies[g.endType])}</textarea>
 <div class="postcard-bottom"><button class="textbtn" data-do="useSample">${I('RotateCcw',18)} 恢复参考句</button><span id="charcount"></span></div>
 <div class="signature">晴川街的新朋友</div><div class="actions">${craft('signCard','post')}</div></section></div>`,page!=='card');
 mission('阿宁今天就要去临江了。你想对她说什么？','三种心意各有一段片尾。卡片可以自己写，存在当前档案里。保存合照时，留言也会印在照片下方。');
 const area=$('#writing');
 function memo(){g.draft=area.value;$('#charcount').textContent=area.value.length+' / 52';$('[data-do="signCard"]').disabled=!area.value.trim();store()}
 area.addEventListener('input',()=>{memo();clearTaskFeedback();forgetCue('#writing');handoff('[data-do="signCard"]',true)});memo();cue('#writing','write')
}
function changeReply(i){
 const g=story();g.drafts??={};g.drafts[g.endType]=$('#writing').value;g.endType=i;g.draft=g.drafts[i]??replies[i];writeCard()
}
function signCard(){
 const g=story(),text=$('#writing').value.trim().replace(/\s+/g,' ');
 if(!text){message('还有一张空白卡片。可以用参考句，也可以自己写。');return}
 g.text=text;g.signed=true;g.screen='street';delete g.drafts;delete g.draft;store();street();say(-1,'给阿宁的卡片','“'+esc(text)+'”',[['goPlace:stop','去车站赴约'],['dismiss','再逛一会儿']])
}
const cropOf=c=>({x:c.x,y:c.y,w:1/c.z});
function checkShot(c,l){
 const {x,y,w}=cropOf(c),contains=(a,b,r,d)=>x<=a&&y<=b&&x+w>=r&&y+w>=d;
 // Bounds in the v1.3 station artwork, normalized to the full frame.
 const ok=[['三位朋友',contains(.233,.011,.775,.557)],['手里的花',contains(.348,.57,.519,.821)],['空中纸鹤',contains(.104,.061,.172,.147)]].slice(0,l+1);
 if(l===2)ok.push(['近景 1.15× 以上',c.z>=1.15]);return ok
}
function cameraPage(){
 hideTalk();let g=story();g.screen='camera';if(!g.shot)g.shot={x:.045,y:.082,z:1.45};store();
 screen('camera',`<div class="camera-dark"></div>${head('晴川街车站','傍晚','street')}
 <div class="camera-kit"><section class="viewfinder" aria-label="可拖动画面调整取景"><div id="cphoto"></div><div class="frame-lines"></div><div class="frame-center"></div><span class="exposure">${I('Aperture',21)}　<span id="zoomVal"></span></span><i class="frame-count">07 / 07</i></section>
 <aside class="camera-controls">
 <div id="shotRules"></div>
 <div class="row">${icon('zoom:-1','Minus','缩小','step-cam')}<div class="lens-scale"></div>${icon('zoom:1','Plus','放大','step-cam')}</div>
 ${pill('shutter','拍照','Camera','gold')}</aside></div>
 `);
 mission('第七张合照','拖动画面调整位置。用 − 和 ＋ 调整远近。取景框里的内容就是保存的照片。','方向键移动　·　滚轮缩放　·　空格拍照');
 let dragCam=null,el=$('.viewfinder');
 el.onpointerdown=e=>{if(e.button!==0)return;el.setPointerCapture(e.pointerId);dragCam=[e.clientX,e.clientY,g.shot.x,g.shot.y]};
 el.onpointermove=e=>{if(!dragCam||!el.hasPointerCapture(e.pointerId))return;let r=el.getBoundingClientRect();
  g.shot.x=dragCam[2]-(e.clientX-dragCam[0])/r.width/g.shot.z;
  g.shot.y=dragCam[3]-(e.clientY-dragCam[1])/r.height/g.shot.z;paintShot()};
 el.onpointerup=el.onpointercancel=()=>{dragCam=null;store()};
 el.onwheel=e=>{e.preventDefault();zoomCam(e.deltaY<0?1:-1)};
 paintShot()
}
function paintShot(){
 clearTaskFeedback();let g=story(),c=g.shot;const lim=1-1/c.z;c.x=clamp(c.x,0,lim);c.y=clamp(c.y,0,lim);
 const el=$('#cphoto');el.style.cssText='width:'+100*c.z+'%;height:'+100*c.z+'%;top:'+(-c.y*100*c.z)+'%;left:'+(-c.x*100*c.z)+'%';
 const checks=checkShot(c,g.level),ready=checks.every(item=>item[1]);
 handoff('[data-do="shutter"]',ready);
 if(ready)forgetCue('.step-cam');
 else if(!$('#shotRules').children.length)cue('.step-cam','choice');
 $('#shotRules').innerHTML=checks.map(([k,ok])=>'<div class="frame-tick '+(ok?'ok':'')+'">'+I(ok?'CheckCircle2':'CircleDashed')+k+'</div>').join('');
 $('#zoomVal').textContent=c.z.toFixed(2)+' ×';$('.lens-scale').style.setProperty('--zoom',(c.z-1)*160+'%')
}
function zoomCam(dir){
 let c=story().shot;const z=clamp(Math.round((c.z+.05*dir)*100)/100,1.05,1.6);
 const d=(1/c.z-1/z)/2;c.x+=d;c.y+=d;c.z=z;paintShot();store()
}
function cameraKey(e){
 if(page!=='camera'||overlay||locked)return false;
 const code=e.key.toLowerCase(),s=story().shot;
 if(arrows[code]){let d=arrows[code];s.x+=d==='l'?-.02:d==='r'?.02:0;s.y+=d==='u'?-.02:d==='d'?.02:0;paintShot();store()}
 else if(code==='-'||code==='='||code==='+')zoomCam(code==='-'?-1:1);
 else if(code===' '){if(!e.repeat)shutter()}
 else return false;
 e.preventDefault();return true
}
function shutter(){
 let g=story(),bad=checkShot(g.shot,g.level).find(x=>!x[1]);if(bad){message(bad[0].startsWith('近景')?'近景需要 1.15× 或更近。':'「'+bad[0]+'」还没拍全。');return}
 const frame=$('.viewfinder');locked=true;
 if(!S.lowMotion)frame.animate([{filter:'brightness(1)'},{filter:'brightness(2.3)',offset:.18},{filter:'brightness(1)'}],{duration:440,easing:'ease-out'});
 setTimeout(()=>{
  locked=false;if(page!=='camera')return;let p={level:g.level,choice:g.endType,text:g.text,shot:{...g.shot},tokens:g.tokens.length};
  S.album=S.album.filter(a=>a.choice!==p.choice).concat(p);if(!S.ended.includes(p.choice))S.ended.push(p.choice);
  g.done=true;g.screen='ending';store();ending(p);delight($('.finished-print'),40)
 },S.lowMotion?0:365)
}
function endBook(){
 if(!S.album.length)return storyEntry();ending(S.album.at(-1))
}
function ending(p){
 closeDialog();lastEnding=p;let c=p.shot;
 screen('ending',`<div class="end-back"></div>${head('第七张合照','第一章 完','home',pill('storyMenu','重访晴川街','Map','glass'))}
 <div class="ending-grid"><div class="finished-print"><div class="final-photo"><i style="width:${100*c.z}%;height:${100*c.z}%;top:${-c.y*c.z*100}%;left:${-c.x*c.z*100}%"></i></div>
 <div class="print-bottom"><span>晴川街　·　第七年</span>${crane()}</div></div>
 <div class="letter-end">
 <h1>${epTitles[p.choice]}</h1><h3>${answers[p.choice][0]}</h3><p>${answers[p.choice][1]}</p>
 <div class="mywords"><p>${esc(p.text)}</p></div>
 ${p.tokens===3?btn('bonus',I('Mail',21)+' 读夏姐的短信','textbtn bonus'):''}
 <div class="row">${pill('savePic:'+p.choice,'保存合照','Download','gold')+pill('printAt:0','翻看相册','BookImage','glass')}</div></div></div>
 ${S.ended.length>1?'<div class="end-nav">'+epTitles.map((t,i)=>S.ended.includes(i)?btn('ending:'+i,I('Images',19)+' '+t,'ending-tab '+(i===p.choice?'current':'')):'').join('')+'</div>':''}`)
}
async function savePicture(id){
 let p=S.album.find(a=>a.choice===id);if(!p)return;
 try{
  const ur=getComputedStyle(app).getPropertyValue('--seventh').trim().replace(/^url\(["']?/,'').replace(/["']?\)$/,'');
  const img=new Image();img.src=ur;await img.decode();const cv=document.createElement('canvas');cv.width=1696;cv.height=1160;
  const ctx=cv.getContext('2d');ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,cv.width,cv.height);
  const c=p.shot;ctx.drawImage(img,img.width*c.x,img.height*c.y,img.width/c.z,img.height/c.z,48,48,1600,900);
  ctx.fillStyle='#354766';ctx.font='bold 35px "Microsoft YaHei", sans-serif';ctx.fillText('晴川街　·　第七年',67,1026);
  ctx.font='31px "Microsoft YaHei", sans-serif';ctx.fillText(p.text,67,1100,1550);
  if(connected){toDesk('photo',{url:cv.toDataURL('image/png')});return}
  const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));if(!blob)throw Error();
  let dl=document.createElement('a');dl.href=URL.createObjectURL(blob);dl.download='晴川街_第七张合照_'+epTitles[id]+'.png';document.body.append(dl);dl.click();dl.remove();setTimeout(()=>URL.revokeObjectURL(dl.href),25000);message('已请求保存带有卡片留言的合照。')
 }catch{message('这个环境无法导出。合照已保存在纪念册里。')}
}
function storyAction(act,a,b,el){
 let g=story();
 switch(act){
 case 'storyMenu':storyEntry();break;
 case 'howS':storyHelp();break;
 case 'style':S.style=+a;store();storyEntry();break;
 case 'beginS':if(g&&!g.done){dialog('new',`<h2>重新开始第一章？</h2><p>这次未完成的故事进度会重置。已收录的片尾和其他游戏的进度仍然保留。</p><div class="actions">${pill('close','取消','X')+pill('newS','重新开始','RotateCcw','blue')}</div>`)}else freshStory();break;
 case 'newS':freshStory();break;
 case 'continueS':continueStory();break;
 case 'street':street();break;
 case 'diff':chooseDifficulty();break;
 case 'applyLevel':changeDifficulty(+a);break;
 case 'taskGuide':taskGuide();break;
 case 'walk':case 'goPlace':closeDialog();if(page!=='street'||$('.talkbox'))street();hideTalk();walkTo(places[a].slice(0,2),a);break;
 case 'interact':interact(a);break;
 case 'bag':bag();break;
 case 'discoveries':discoveries();break;
 case 'token':if(!g.tokens.includes(a))g.tokens.push(a);hideTalk();street();delight($('#walker'));message('已收藏街角回忆　'+g.tokens.length+' / 3');break;
 case 'dismiss':hideTalk();street();break;
 case 'askWhy':say(0,'夏姐',words('那天下雨，林舟把伞往阿宁那边移了移。“我没淋湿。”他一抬手，袖口的水就滴了下来。阿宁笑了。','那年阿宁没考上，回家的路上一声不吭。林舟把伞往她那边挪了挪，笑着说自己没淋着。一抬手，袖口还在滴水。阿宁这才笑了。'),[['accept','今年也得拍！']],'','quiet');break;
 case 'accept':g.met=true;errands();break;
 case 'watchStore':case 'holdIt':
  g.askedLin=true;store();say(2,'林舟',act==='watchStore'?'这台收银机老卡纸，连我都要哄它半天。还是我守着吧。你能帮我把相册带过去吗？':'她这回去临江，过年都不一定回来。还是今天给她吧。',[['borrowRight','行，我给她捎过去。']],'','borrow');break;
 case 'borrowWrong':g.wrongBook=true;note('borrow','miss',$('.dialogue p').innerText,el.innerText.trim(),'相册在林舟手里，要还给阿宁。','borrow'+g.level);atBook(g,true);break;
 case 'borrowRight':{
  const guided=g.wordHelp||g.wrongBook||g.askedLin;
  note('borrow',guided?'guided':'practice',$('.dialogue p').innerText,el.innerText.trim(),'从林舟手里拿到相册，交还给阿宁。','borrow'+g.level);
  g.album=true;store();say(2,'林舟','谢谢！她都快上车了，我还怕来不及呢。',[[!g.letter?'goPlace:mail':g.when?'albumTask':'goPlace:stop',!g.letter?'去取改签留言':g.when?'整理相册':'去核对见面时间'],['dismiss','把相册放进包里']],'','borrow');if(g.level!==2){const e=$('.speaker-name');e.insertAdjacentHTML('beforeend','<i class="ink-ok" aria-label="回答正确">'+I('Check',24)+'</i>')}break}
 case 'bus':g.row=+a;timetable();break;
 case 'time':g.time=clamp(g.time+(+a),16*60+40,18*60+30);$('#clockTime').textContent=fmt(g.time);
  clearTaskFeedback();forgetCue('.step-time');handoff('[data-do="meet"]',g.row!==null);store();break;
 case 'meet':checkMeeting();break;
 case 'hintTime':hintTime();break;
 case 'albumTask':arrangement();break;
 case 'tile':if(g.hand!==null&&g.hand!==+a)swapPhotos(g.hand,+a);else {g.hand=g.hand===+a?null:+a;arrangement()}break;
 case 'undoPhoto':if(g.photosUndo.length)g.tiles=g.photosUndo.pop();g.hand=null;arrangement();break;
 case 'photoHelp':helpPhoto();break;
 case 'sealPhotos':sealPhotos();break;
 case 'packS':storyFlowers();break;
 case 'giftBud':if(g.pile.length<3){g.pile.push(a);storyFlowers()}else message('这束花已经满了，可以点花取下。');break;
 case 'dropGift':g.pile.splice(+a,1);storyFlowers();break;
 case 'wantBud':message('点左边的花材来添加。');break;
 case 'packGift':packGift();break;
 case 'cardTask':writeCard();break;
 case 'reply':changeReply(+a);break;
 case 'useSample':g.draft=replies[g.endType];writeCard();break;
 case 'signCard':signCard();break;
 case 'takeS':cameraPage();break;
 case 'zoom':zoomCam(+a);break;
 case 'centerCam':message(words('三位朋友的脸都要在画面里。','拉远镜头，留下三个人和花。','1.15×，纸鹤在左上角。'),4200);break;
 case 'shutter':shutter();break;
 case 'ending':ending(S.album.find(v=>v.choice===+a));break;
 case 'endBook':endBook();break;
 case 'savePic':savePicture(+a);break;
 case 'bonus':dialog('bonus',`<h2>夏姐的短信</h2><p>单车是阿宁的，长椅旁那棵树是我们仨量身高的地方。至于你窗台上的蓝杯子……</p><p>那间屋子以前是她住的。她说，杯沿虽然磕了一小块，插花倒刚好。</p><div class="actions">${pill('close','收好短信','Mail','blue')}</div>`);break;
 default:return false
 }
 return true
}
