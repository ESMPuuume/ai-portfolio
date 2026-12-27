const mediaReduced=matchMedia('(prefers-reduced-motion: reduce)');
const noMotion=()=>P.reduced||mediaReduced.matches;
let zoom=1;
function stopMotion(){
 for(const anim of document.getAnimations())anim.cancel();
 for(const node of all('.leavingView,.tapWave,.navCursor,.saveCoin,.tabInk'))node.remove();
}
mediaReduced.addEventListener('change',()=>{
 document.body.classList.toggle('reduced',noMotion());if(noMotion())stopMotion()
});
// Work in CSS pixels, including on 4:3 monitors and when WebView2 changes DPI.
// Keep enough logical space for an editor, without turning a short wide display
// into an enormous canvas. Games have their own 16:9 fit inside the viewport.
function setScale(){
 const w=innerWidth,h=innerHeight;if(w<2||h<2)return;
 const fitW=Math.min(w/1000,Math.max(w/1410,(w+560)/1800));
 const fitH=Math.min(h/635,Math.max(h/818,h/1440+.42));
 const z=here.page==='games'?1:Math.min(1.65,Math.max(.60,Math.min(fitW,fitH)));
 zoom=Math.floor(z*1000)/1000;
 const usable=h/zoom,span=w/zoom,scaleStep=Math.min(1,Math.max(0,(usable-608)/245));
 const apply=(prop,value)=>A.style.setProperty(prop,value);
 apply('--railRow',(31+scaleStep*11.2)+'px');
 apply('--railLogo',(57+scaleStep*36)+'px');
 apply('--navPad',(3+scaleStep*10)+'px');
 apply('--navGap',(scaleStep*2.8)+'px');
 apply('--userHeight',(50+scaleStep*22)+'px');
 apply('--side',Math.max(164,Math.min(208,.132*span+32))+'px');
 document.documentElement.style.setProperty('--zoom',zoom);
 A.style.zoom=zoom;A.style.width=span+'px';A.style.height=usable+'px';
 const ui=document.body.classList;
 ui.toggle('short',usable<853);ui.toggle('condensed',usable<710);
 ui.toggle('tight',usable<620);ui.toggle('compact',usable<790);
 ui.toggle('narrow',span<1220);ui.toggle('tiny',span<980);
 ui.toggle('bigtype',!!P.large)
}
let resizing=0;
function resizeDesk(){
 if(resizing)return;
 resizing=requestAnimationFrame(()=>{
  resizing=0;setScale();
  const link=one('.zyMenu .navitem.on',A);
  if(link)positionPill(link,null);
  const dialog=$('panel');if(dialog?.open)dialog.style.setProperty('--panelH',innerHeight+'px')
 })
}
window.addEventListener('resize',resizeDesk);
window.visualViewport?.addEventListener('resize',resizeDesk);
const easing='cubic-bezier(.22,.76,.18,1)';
function animate(el,frames,ms=230,options={}){
 if(!el||noMotion()||!el.animate)return null;
 return el.animate(frames,{duration:ms,easing,...options})
}
function animatePanel(el){animate(el,[{opacity:.3,transform:'translateY(12px) scale(.982)'},{opacity:1,transform:'none'}],205)}
function elRect(q){return (typeof q==='string'?one(q):q)?.getBoundingClientRect()}
function beforeDraw(kind){
 all('.leavingView').forEach(x=>x.remove());if(noMotion()||!A.firstElementChild)return {};
 const map=new Map();
 for(const el of all('[data-track]',A)){
   // Measure inside the exercise so an unfinished page entrance does not
   // appear to move every sentence in the list.
   const r=elRect(el),p=elRect(el.parentElement);map.set(el.dataset.track,{x:r.x-p.x,y:r.y-p.y})
 }
 const tab=one('.studyNav .active,.phTabs .now',A);
 return {map,rail:elRect(one('.railPill,.navitem.on',A)),railKey:one('.zyMenu .navitem.on',A)?.dataset.nav,
  tab:elRect(tab?.querySelector('.tabInk')||tab),tabGroup:tab?.closest('.phTabs')?'ph':'study',
  meter:elRect('.meter .track i,.progressBar .track i,.reviewBar .track i'),oldScroll:one('.chatbody')?.scrollTop}
}
// Keep the actual rail, focus and scroll position while replacing only the workspace.
// A tab change must not produce a second live menu or restart every icon's hover.
function mountShell(markup){
 const root=A.firstElementChild,side=root?.querySelector(':scope > .zySide');
 if(!side||!markup.includes('class="app zystudio ')){A.innerHTML=markup;return}
 const template=document.createElement('template');template.innerHTML=markup;
 const fresh=template.content.firstElementChild,slot=fresh.querySelector('.zySide');
 const menu=side.querySelector('.zyMenu'),next=slot.querySelector('.zyMenu');
 const oldItems=[...menu.querySelectorAll('.navitem')],newItems=[...next.querySelectorAll('.navitem')];
 if(!fresh.querySelector('.workspace')){A.innerHTML=markup;return}
 const rebuild=oldItems.length!==newItems.length||oldItems.some((el,i)=>el.dataset.do!==newItems[i].dataset.do||el.title!==newItems[i].title);
 if(rebuild){
  menu.replaceChildren(...next.childNodes);
  side.querySelector('.railSettings').replaceWith(slot.querySelector('.railSettings'))
 }else for(const [i,item] of newItems.entries()){
  const el=oldItems[i];
  if(el.className!==item.className)el.className=item.className;
  if(item.hasAttribute('aria-current'))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  if(el.innerHTML!==item.innerHTML)el.replaceChildren(...item.childNodes)
 }
 const oldUser=side.querySelector('.account'),newUser=slot.querySelector('.account');
 if(oldUser.outerHTML!==newUser.outerHTML)oldUser.replaceWith(newUser);
 root.className=fresh.className;
 root.querySelector('.workspace').replaceWith(fresh.querySelector('.workspace'))
}
function positionPill(active,prev){
 const menu=active.parentElement;
 const box=elRect(active),bounds=elRect(menu);
 let pill=menu.querySelector('.railPill');
 if(!pill){pill=document.createElement('i');pill.className='railPill';pill.setAttribute('aria-hidden','true');menu.prepend(pill)}
 const y=(box.top-bounds.top)/zoom+menu.scrollTop;
 const delta=prev?.rail?(prev.rail.top-box.top)/zoom:0;
 const moved=prev?.railKey!=null&&prev.railKey!==active.dataset.nav;
 if(!moved&&prev&&pill.dataset.at===active.dataset.nav&&pill.style.top===y+'px')return;
 pill.getAnimations().forEach(a=>a.cancel());
 pill.dataset.at=active.dataset.nav;
 Object.assign(pill.style,{top:y+'px',width:box.width/zoom+'px',height:box.height/zoom+'px'});
 if(moved&&Math.abs(delta)>1&&!noMotion()){
  const far=Math.abs(delta)>box.height/zoom*3.3;
  animate(pill,far?[{opacity:.42,transform:'translateY('+Math.sign(delta)*9+'px)'},{opacity:1,transform:'none'}]:
   [{transform:'translateY('+delta+'px)'},{transform:'translateY(0px)'}],far?140:185,
   {easing:'cubic-bezier(.24,.7,.26,1)'})
 }
}
function inkMotion(prev){
 const el=one('.phTabs .now,.studyNav .active',A);
 if(!el||!prev.tab||prev.tabGroup!==(el.closest('.phTabs')?'ph':'study')||noMotion())return;
 const rect=elRect(el),dx=(prev.tab.left-rect.left)/zoom;
 if(Math.abs(dx)<1||rect.width<1)return;
 const ink=document.createElement('i');ink.className='tabInk';el.append(ink);
 animate(ink,[{transform:'translateX('+dx+'px) scaleX('+(prev.tab.width/rect.width)+')'},{transform:'none'}],180)?.finished.then(()=>ink.remove(),()=>ink.remove())
}
function syncDesk(prev){
 const link=one('.zyMenu .navitem.on',A);
 if(!link)return;
 const menu=link.parentElement;
 const r=elRect(link),clip=elRect(menu);
 if(prev.railKey!==link.dataset.nav&&clip.height>0){
  if(r.top<clip.top-1)menu.scrollTop+=(r.top-clip.top)/zoom;
  else if(r.bottom>clip.bottom+1)menu.scrollTop+=(r.bottom-clip.bottom)/zoom
 }
 positionPill(link,prev);inkMotion(prev)
}
function motion(prev,kind){
 const main=one('main',A)||A.firstElementChild;if(!main||noMotion())return;
 const step=['enter','in','back'].includes(kind),back=kind==='back';
 if(step){
   const active=one('.navitem.on',A);
   const changePage=prev.railKey!==active?.dataset.nav;
   const phTabs=one('.phTabs',main);
   const body=phTabs?.nextElementSibling||main;
   animate(body,[{opacity:.74,transform:changePage?'translateY(4px)':'translateX('+(back?-5:5)+'px)'},{opacity:1,transform:'none'}],165);
   all('.barStick',main).forEach((el,i)=>animate(el,[{transform:'scaleY(.12)',transformOrigin:'bottom',opacity:.1},{transform:'scaleY(1)',transformOrigin:'bottom',opacity:1}],390,{delay:45+i*26,fill:'backwards'}));
 }else if(kind==='next'||kind==='change'){
  const aim=one('.phTabs',main)?.nextElementSibling||one('.reviewSheet,.hzPractice,.testing,.firstBody,.sorting,.pracZone,.studyTable,.exlist,.writeSpace,.readerThread,.samples,.util',main)||main;
  animate(aim,[{opacity:.75,transform:'translateY(4px)'},{opacity:1,transform:'none'}],156)
 }
 if(kind==='swap')for(const el of all('[data-track]',main)){
   const old=prev.map?.get(el.dataset.track);if(!old)continue;
   const b=elRect(el),p=elRect(el.parentElement),dx=(old.x-(b.x-p.x))/zoom,dy=(old.y-(b.y-p.y))/zoom;
   if(Math.abs(dx)>.5||Math.abs(dy)>.5)animate(el,[{transform:`translate(${dx}px,${dy}px)`},{offset:.5,transform:`translate(${dx/2+(dy>0?-10:10)}px,${dy/2}px) scale(.985)`},{transform:'none'}],340)
 }
 if(prev.meter){const next=one('.meter .track i,.progressBar .track i,.reviewBar .track i',main),after=elRect(next);if(after&&after.width>5)animate(next,[{transformOrigin:'left',transform:'scaleX('+Math.min(1.5,prev.meter.width/after.width)+')'},{transformOrigin:'left',transform:'none'}],330)}
 if(kind==='choose'){
   const selected=one('.opt.selected,.pickword.current,.hzChoice.selected,.hzChoice.miss,.rOpt.rRight,.rOpt.rWrong,.pickedWord,.answerPill.sel',main);
   animate(selected,[{transform:'scale(.975)'},{offset:.64,transform:'scale(1.009)'},{transform:'scale(1)'}],220);
   const f=one('.field.faded',main),selectedGlyph=one('.hzChoice.selected b,.hzChoice.miss b',main);
   if(f&&selectedGlyph){const a=elRect(f),b=elRect(selectedGlyph); animate(f,[{transform:`translate(${(b.left+b.width/2-a.left-a.width/2)/zoom}px,${(b.top+b.height/2-a.top-a.height/2)/zoom}px) scale(.46)`,opacity:.6},{transform:'none',opacity:1}],280);animate(one('.accentH',main),[{opacity:.1,transform:'scale(.9)'},{opacity:1,transform:'none'}],245,{delay:145,fill:'backwards'})}
 }
 if(['done','feedback','help'].includes(kind)){
  for(const el of all('.wordhint,.revAns,.explanation,.orderHint,.editedNote,.checkResult,.quickDef,.coachbox,.lessonTip,.congrats',main))animate(el,[{opacity:.12,transform:'translateY(9px)'},{opacity:1,transform:'none'}],230);
  const row=one('.checkMark,.revGood .an,.tipright .an,.good svg,.changes span,.completed span,.readingMark',main);
  animate(row,[{transform:'scale(.65)',opacity:.2},{transform:'scale(1.09)',offset:.72},{transform:'none',opacity:1}],285,{delay:75,fill:'backwards'});
  animate(one('.changes s',main),[{opacity:0},{opacity:1}],200);
 }
 if(kind==='reply'){
   animate(all('.utter.lin .bubble',main).at(-1),[{transform:'translateY(9px) scale(.97)',opacity:.08,transformOrigin:'bottom left'},{transform:'none',opacity:1}],243);
 }else if(kind==='talk'||kind==='answer'){
   const bub=all('.utter .bubble,.aidAnswer,.meRead p',main).at(-1);
   animate(bub,[{transform:'translateY(10px) scale(.97)',opacity:.12},{transform:'none',opacity:1}],255);
   const t=all('.taskLine.tick .i',main).at(-1);animate(t,[{transform:'scale(.6)'},{offset:.66,transform:'scale(1.2)'},{transform:'none'}],260)
 }
 enhanceMotion(kind,main,prev);

}
function touch(el,event){
 if(noMotion()||!el?.isConnected)return;
 const r=elRect(el);if(!r?.width)return;
 const wave=document.createElement('b'),x=event?.clientX||r.left+r.width/2,y=event?.clientY||r.top+r.height/2;
 wave.className='tapWave';wave.setAttribute('aria-hidden','true');wave.style.cssText='top:'+y+'px;left:'+x+'px';(el.closest('dialog')||document.body).append(wave);
 const f=animate(wave,[{opacity:.42,transform:'scale(.22)'},{opacity:0,transform:'scale(1.4)'}],330);
 if(f)f.finished.then(()=>wave.remove(),()=>wave.remove());else wave.remove()
}
function saveMotion(el){
 const from=elRect(el),to=elRect('.navitem[data-nav="5"]');
 if(!from||!to||noMotion())return;
 const coin=document.createElement('i');coin.className='saveCoin';coin.innerHTML=svg('Bookmark',18);document.body.append(coin);
 const x=from.x+from.width/2,y=from.y+from.height/2,dx=to.x+to.width/2,dy=to.y+to.height/2;
 const f=animate(coin,[{left:x+'px',top:y+'px',transform:'scale(.8)'},{left:(x+dx)/2+'px',top:(Math.min(y,dy)-45)+'px',offset:.52,transform:'scale(1)'},{left:dx+'px',top:dy+'px',opacity:0,transform:'scale(.52)'}],530);
 if(f)f.finished.then(()=>coin.remove(),()=>coin.remove());else coin.remove()
}

// A short visual consequence belongs to the control that caused it. All state
// commits happen first, and no timer may advance a lesson or mark an answer.
function enhanceMotion(kind,main,prev){
 const pick=q=>one(q,main);
 if(kind==='tabs'){
  const tab=elRect(pick('.studyNav .active')),dir=prev.tab&&tab?(tab.x<prev.tab.x?-1:1):1;
  for(const el of all('.studyTable,.reviewSheet,.studyArea>.empty,.quickinput',main))
   animate(el,[{opacity:.76,transform:'translateX('+dir*5+'px)'},{opacity:1,transform:'none'}],160)
 }
 if(kind==='talk'){
  const my=all('.utter.me .bubble,.meRead p',main).at(-1),last=all('.utter.lin .bubble',main).at(-1);
  if(my&&!my.getAnimations().length)animate(my,[{opacity:.22,transform:'translateY(22px) scale(.93)',transformOrigin:'right bottom'},{opacity:1,transform:'none'}],205);
  if(last&&my&&(last.compareDocumentPosition(my)&Node.DOCUMENT_POSITION_PRECEDING)){
   animate(last,[{opacity:0,transform:'translateY(9px) scale(.975)',transformOrigin:'left bottom'},{opacity:1,transform:'none'}],236,{delay:124,fill:'backwards'})
  }
  animate(pick('.completed,.chatDone'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],255,{delay:142,fill:'backwards'})
 }
 if(kind==='choose'){
   animate(pick('.gapBox'),[{opacity:.5,transform:'scale(.8)'},{opacity:1,transform:'none'}],225);
   animate(pick('.hzExplain'),[{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],207,{delay:90,fill:'backwards'})
 }
 if(kind==='done'||kind==='feedback'||kind==='answer'){
   const good=pick('.rRight,.solved .opt.selected,.pickword.current'),badge=pick('.rRight .i,.opt.selected .i,.pickword.current>i,.completed span .i');
   animate(good,[{transform:'scale(.991)'},{offset:.6,transform:'scale(1.012)'},{transform:'none'}],240);
   animate(badge,[{opacity:.1,transform:'scale(.35) rotate(-15deg)'},{transform:'scale(1.19)',offset:.74,opacity:1},{transform:'none'}],265);
   animate(pick('.rWrong,.opt.err,.pickword.oops'),[{transform:'translateX(0)'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}],218);
   animate(pick('.textMirror mark,.readingMark,.passage strong'),[{backgroundColor:'#ffe4af30'},{backgroundColor:'#ffdf90',offset:.48},{backgroundColor:kind==='done'?'#d9f1df':'#ffe6b2'}],465);
   animate(pick('.editNote .fixrow,.correctArea,.revAns .an,.orderHint .an'),[{transform:'rotate(-10deg) scale(.85)'},{transform:'none'}],250)
 }
 if(kind==='help'){
   animate(pick('.correctArea,.pattern,.coachTip,.lessonContext .pattern'),[{opacity:.14,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],245)
 }
 if(kind==='next'){
   animate(pick('.testhead .qsteps .now,.reviewBar b'),[{opacity:.32,transform:'scale(.88)'},{opacity:1,transform:'none'}],250)
 }
}
