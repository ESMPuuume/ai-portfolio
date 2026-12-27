'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const scene=$('#scene'),app=$('#app'),modal=$('#modal'),fx=$('#fx');
const esc=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const two=n=>('0'+n).slice(-2), clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function I(k,s=22){if(!ICONS[k])console.warn('Icon',k);return `<svg class="ico" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||''}</svg>`}
const btn=(act,body,cls='',title='',more='')=>`<button type="button" data-do="${act}" class="${cls}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''} ${more}>${body}</button>`;
const icon=(action,name,title,cls='round')=>btn(action,I(name,23),cls,title);
const pill=(action,label,name,cls='mild',disabled=false)=>btn(action,(name?I(name,21):'')+'<span>'+label+'</span>','pill '+cls,'',disabled?'disabled':'');
const stars=(n=0)=>`<span class="stars" aria-label="${n} 颗星">${seq(3).map(i=>'<i class="'+(i<n?'lit':'')+'">'+I('Star',20)+'</i>').join('')}</span>`;
function an(n=0){return `<i class="an a${n}" aria-hidden="true"></i>`}
const cameo=(n,c='')=>`<i aria-hidden="true" class="cameo ${c}"><i class="por p${n}"></i></i>`;
const photo=i=>`<i class="photo pic${i}" role="img" aria-label="${i===6?'车站前的第七张合照':photoNames[i]}"></i>`;
const aboutSave=connected?'游戏进度随学习档案保存。访客退出前请导出完整档案。':'游戏进度保存在当前浏览器里。';
const langs=['简明','标准','挑战'];
const SAVE_KEY='zhiyan.qingchuan.arcade.21';
const freshState=()=>({ver:1,night:false,lowMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,
 levels:{ear:{},text:{},shop:{}},ribbon:0,album:[],echo:null,shop:null,story:null,style:1,flagged:{},ended:[],records:{}});
let S=freshState();
let writable=true,broken=false;
try {
 const raw=!connected&&localStorage.getItem(SAVE_KEY);if(raw){const saved=JSON.parse(raw);if(saved?.ver===1&&saved.levels?.ear&&saved.levels.shop&&saved.levels.text&&Array.isArray(saved.ended))Object.assign(S,saved);else broken=true}
}catch(e){writable=false}
if(S.echo&&!S.echo.done){
 const q=S.echo.q,keys=q.nodes||q.rounds.flatMap(r=>[r.start,...r.options]);
 if(keys.some(k=>!DATA.sounds[k])){
   S.echo=null;
 }
}
for(let k of Object.keys(S.flagged))if(k.split('-').some(v=>!DATA.sounds[v]))delete S.flagged[k];
function store(){commitGame()}
let page='home',overlay='',locked=false,timeoutToast=0,playing=false,hear=false,voice=null,track=null,clockId=0;
function resize(){
 const w=innerWidth,h=innerHeight;const k=Math.min(w/1440,h/810);
 app.style.setProperty('--scale',k);app.style.transform='translate(-50%,-50%) scale('+k+')'
}
function message(html,duration=2450){
 if(taskFeedback(html,duration))return;
 const t=$('#toast');clearTimeout(timeoutToast);
 t.innerHTML=html;t.className='show';timeoutToast=setTimeout(()=>t.className='',duration)
}
function untip(){clearTimeout(timeoutToast);$('#toast').className='';clearTaskFeedback()}
function screen(n,html,transition=true){
 let prev=page;if(prev==='street'&&n!==prev)haltWalk();page=n;document.body.dataset.page=n;
 app.classList.toggle('night',!!S.night);app.classList.toggle('reduced',!!S.lowMotion);
 if(connected&&prev!==n)toDesk('location',{where:n});if(prev!==n){untip();stopVoice();endCapture();closeDialog();fx.innerHTML='';}
 scene.className='page pg-'+n;scene.innerHTML=html;musicState();if(transition)fadeIn(scene)
}
function fadeIn(el,ms=270){
 if(!S.lowMotion&&el)el.animate([{opacity:.16,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:ms,easing:'cubic-bezier(.18,.69,.23,1)'})
}
function delight(el,n=22){
 if(S.lowMotion||!el)return;
 const r=el.getBoundingClientRect(),p=app.getBoundingClientRect(),ratio=p.width/1440;
 for(let j=0;j<n;j++){
  let a=document.createElement('i'),t=Math.PI*2*j/n;
  a.style.cssText='position:absolute;width:8px;height:12px;border-radius:60% 8%;background:'+pick(['#fff5cb','#ffce57','#7adecb','#ff9e91'])+';left:'+((r.left+r.width/2-p.left)/ratio)+'px;top:'+((r.top+r.height/2-p.top)/ratio)+'px';
  fx.append(a);
  let x=Math.cos(t)*(45+rand(140)),y=Math.sin(t)*(35+rand(80)),d=rand(220);
  a.animate([{transform:'scale(.6)',opacity:1},{transform:'translate('+x+'px,'+(y-54)+'px) rotate(240deg)',opacity:.97,offset:.62},{transform:'translate('+x*1.1+'px,'+(y+22)+'px) rotate(450deg)',opacity:0}],{duration:700+d,easing:'cubic-bezier(.2,.6,.25,1)'}).onfinish=()=>a.remove()
 }
}
function dialog(id,html,size='',closable=true){
 untip();if(page==='street'&&walkFrame)haltWalk();
 if(overlay==='record'&&id!=='record')endCapture();
 overlay=id;modal.className='open';scene.inert=true;
 modal.innerHTML=`<section role="dialog" aria-modal="true" class="dialog ${size}">${closable?icon('close','X','关闭窗口','round quit'):''}${html}</section>`;
 const start=modal.querySelector('button:not(.quit):not(:disabled),textarea')||modal.querySelector('button');start?.focus({preventScroll:true})
}
function closeDialog(){if(overlay==='record')endCapture();overlay='';modal.className='';modal.innerHTML='';scene.inert=false}
function head(title,desc='',back='home',more='',help=''){
 const kind=desc==='送别卡'?'photo':title.includes('花店')?'flower':title==='回声小径'?'river':title.endsWith('车站')&&desc!=='傍晚'?'stop':'photo';
 const menu=desc==='关卡选择'||desc==='第一章';
 const shop=back==='shopMenu',location=title==='晴川街车站'?desc==='傍晚'?'相机':'车站':title==='花店'?desc==='送别卡'?'送别卡':'花店':title==='第七张合照'?'第七张合照':title;
 const dest={home:'游戏室',storyMenu:'章节选择',street:'晴川街',shopMenu:'花店选关'}[back]||'上页';
 const tag=shop?`<div class="shop-chapter">${chapterSeal(S.shop.l)}<b>${F_LEVELS[S.shop.l][0]}</b></div>`:'';
 return `<header class="gamebar crafted">${signReturn(back,menu?'游戏室':location,kind,'返回'+dest)}${tag}<div class="space"></div>${more}${help?icon(help,'CircleHelp','玩法说明'):''}${icon('options','Settings','设置')}</header>`
}
const heroPortrait=()=>'<i class="travel-portrait" aria-hidden="true"></i>';
const ribbonNames=['海盐蓝','晚霞红','青梅绿','丁香紫'];
const totalShop=()=>Object.values(S.levels.shop).reduce((a,b)=>a+b,0);
const unlocked=i=>totalShop()>=[0,3,8,15][i];
const totalGame=(kind)=>Object.keys(kind==='e'?{...S.levels.text,...S.levels.ear}:S.levels.shop).length;
const progress=(mode)=>Object.values(S.levels[mode]).reduce((a,b)=>a+b,0);
const tagline=(n,text)=>'<div class="kicker"><span>'+n+'</span>'+text+'</div>';
function home(){
 locked=false;stopVoice();closeDialog();store();
 const games=[
  ['echoMenu','回声小径','Waves',S.echo],['shopMenu','街角花店','Flower2',S.shop],['storyMenu','第七张合照','Camera',S.story]
 ];
 screen('home',`<div class="window"></div><div class="window-shade"></div>
 <div class="brand">${LOGO}知言</div>
 <div class="home-config">${pill('memories','纪念册','BookHeart','glass')+icon('night',S.night?'Sun':'Moon',S.night?'切换日间':'切换夜间')+icon('music',playing?'Music2':'VolumeX',playing?'关闭配乐':'开启配乐')+icon('options','Settings2','设置')}</div>
 <div class="hometitle"><h1>晴川街<span>游戏室</span></h1></div>
 <div class="home-cards">${games.map(([act,t,ic,played],i)=>btn(act,`<div class="cover"><div class="art"></div></div>
 <div class="cardtext"><h2>${t}</h2><span class="opener">${played&&!played.done?I('Play',25):I('ChevronRight',29)}</span></div>`,'game-card gc'+i,t)).join('')}</div>
 <footer class="home-foot">${!writable?'<span>'+I('TriangleAlert',19)+' 无法保存进度</span>':''}<div class="space"></div>${btn('quickGuide','English help','textbtn')+btn('credits','制作与授权','textbtn')}</footer>`);
}
function options(){
 const entry=(name,act,label,ic,on=false)=>'<div class="setting"><b>'+name+'</b>'+pill(act,label,ic,on?'blue':'mild')+'</div>';
 dialog('options',`<h2>设置</h2>
 ${entry('街区配乐','music',playing?'已开启':'已关闭',playing?'Music2':'VolumeX',playing)}
 ${entry('游戏室','night',S.night?'幽兰夜色':'晴日窗边',S.night?'Moon':'Sun')}
 ${entry('减少动态效果','reduce',S.lowMotion?'已开启':'已关闭','Wind',S.lowMotion)}
 <details class="fold"><summary>声音与本机存档</summary><p>配乐在小径自动暂停。听辨会播放音节。${connected?'跟读时可以重听原音，桌面自习室不使用麦克风。':'跟读可以不录音。只有设备支持并明确授权后，才能临时录音回听。'}</p><p>${writable?aboutSave:'当前环境无法保存进度。'}</p></details>
 ${page==='home'?'<div class="row setup-links">'+btn('forget','清除游戏进度','textbtn')+'</div>':''}
 <div class="actions">${page==='home'?pill('credits','制作与授权','Info'):pill('home','保存并回游戏室','House')}${pill('close','返回','Check','blue')}</div>`)
}
function credits(){
 dialog('credits',`<h2>知言 · 晴川街游戏室</h2><h3>中文自习室 2.1　·　晴川街</h3>
 <p>角色与街景为本作生成的原创插画，文本、玩法和场景由人机协作设计。音乐由 OpenAI Sound 生成。所有音节、图片和配乐随包提供，无需联网。</p>
 <h3>普通话单音节录音</h3><p>Chen Wang、Hugo Pierre Lopez · Audio-CMN（2015），原始 MP3 未改动。CC BY-SA 4.0。语音素材许可独立于游戏其他部分。</p>
 <p class="copy">github.com/hugolpz/audio-cmn/tree/master/64k/syllabs<br>creativecommons.org/licenses/by-sa/4.0/</p>
 <h3>图标与许可</h3><p>Lucide 图标。以下收录图标及语音许可全文。</p><details><summary>许可全文</summary><pre>${esc(NOTICE)}</pre></details>`,'wide legal')
}
function memories(){
 const souvenirs=[
  ['河上的纸鹤','通过任意一关回声小径',totalGame('e')],
  ['第一束花','完成花店的任意一关',totalGame('f')],
  ['第七张合照','完成第一章',S.ended.length]
 ];
 const trouble=Object.entries(S.flagged).filter(([k,v])=>v.miss>v.fixed).sort((a,b)=>(b[1].miss-b[1].fixed)-(a[1].miss-a[1].fixed)).slice(0,4);
 dialog('memories',`<h2>晴川街纪念册</h2><div class="souvenirs">${souvenirs.map(([t,d,got],j)=>btn(got?['echoMenu','shopMenu','endBook'][j]:['echoMenu','shopMenu','storyMenu'][j],`<div class="souvenir sou${j} ${got?'':'unearned'}">${got?'':I('LockKeyhole',32)}</div><b>${t}</b>`,'soucard',got?t:t+' · '+d)).join('')}</div>
 <div class="stats"><span>听辨　<b>${progress('ear')} / 27</b> 星</span><span>拼音　<b>${progress('text')} / 27</b> 星</span><span>花店　<b>${totalShop()} / 27</b> 星</span><span>片尾　<b>${S.ended.length} / 3</b></span></div>
 ${trouble.length?'<h3>容易混淆的读音</h3><div class="row study-again">'+trouble.map(([k])=>pill('practice:'+k,k.split('-').map(py).join(' / '),'AudioLines')).join('')+'</div>':''}`,'wide')
}
function stopVoice(){if(voice){voice.pause();voice.onended=voice.onerror=null;voice=null}$$('.voicing').forEach(el=>el.classList.remove('voicing'))}
function speak(id,el,done){
 stopVoice();if(!hear||!DATA.sounds[id])return;
 let v=voice=new Audio(DATA.sounds[id]);el?.classList.add('voicing');
 v.onended=()=>{if(voice===v){stopVoice();done?.()}};v.play().catch(()=>{if(voice===v){stopVoice();message('没有播放成功，可切换到拼音模式。')}})
}
function musicState(){
 if(!track&&!playing)return;
 if(!track){track=new Audio(DATA.theme);track.loop=true;track.volume=.24}
 const play=playing&&!document.hidden&&!page.startsWith('echo')&&overlay!=='record';
 if(play&&track.paused)track.play().catch(e=>{if(e.name!=='AbortError'){playing=false;message('此设备无法播放配乐。')}});
 else if(!play&&!track.paused)track.pause()
}
function backDefault(){
 if(locked)return;
 if(inRun()){if(overlay==='arcEnd')leaveRun();else if(overlay==='paused')resumeRun();else pauseRun();return}
 if(overlay){if($('.dialog .quit'))closeDialog();else if(overlay==='counterDone')levelMenu('f');else if(overlay==='win'||overlay==='receipt')home();else if(['rightTime','gift','photosOk'].includes(overlay))street();return}
 if(page==='street'&&$('.talkbox'))return street();
 if(page==='echo')return levelMenu('e');
 if(page==='shop'||page==='counter')return levelMenu('f');
 if(page==='street')return storyEntry();
 if(['album','bouquet','schedule','camera','card'].includes(page))return street();
 if(page!=='home')home()
}
function levelMenu(type){
 const echo=type==='e',levels=echo?ECHO:F_LEVELS,last=echo?S.echo:S.shop,mode=echo?(hear?'ear':'text'):'shop';
 const title=echo?'回声小径':'街角花店',labels=echo?['辨音','进阶','取灯']:['见习','接单','忙时'];
 closeDialog();locked=false;stopVoice();
 screen(echo?'echoMenu':'shopMenu',`<div class="level-art"></div><div class="level-veil"></div><div class="cover-sheet" aria-hidden="true"></div>
 ${head(title,'关卡选择', 'home',(echo?'':pill('counter','五枝花','Flower2','glass'))+pill('memories','纪念册','BookHeart','glass'),echo?'howE':'howF')}
 <aside class="level-aside"><h1>${title}</h1>
 ${echo?`<div class="switch">${btn('mode:text',I('Type')+'拼音',hear?'':'chosen','拼音（静音）')+btn('mode:ear',I('Headphones')+'听辨',hear?'chosen':'','听辨（有声）')}</div>`:`<div class="ribbon-opts">${I('Palette',24)}${ribbonNames.map((n,i)=>btn('ribbon:'+i,unlocked(i)?(i===S.ribbon?I('Check',18):''):I('Lock',15),'ribbon-option r'+i,n+(unlocked(i)?'':' · '+[0,3,8,15][i]+' 星可用'))).join('')}</div>`}
 <div class="aside-foot">${last&&!last.done?pill(echo?'resumeE':'resumeF','继续第 '+(last.l+1)+' 关','Play','gold'):pill((echo?'e:':'f:')+clamp(levels.findIndex((_,i)=>!S.levels[mode][i]),0,8),'开始游戏','Play','gold')}</div>
 ${btn('arc:'+type,I(echo?'AudioLines':'Timer',21)+' <b>'+(echo?'回声接力':'打烊前一分钟')+'</b> '+I('ArrowUpRight',19),'bonus-game')}
 </aside>
 <section class="levels"><div class="binding" aria-hidden="true">${seq(4).map(()=>'<i></i>').join('')}</div><div class="levelstitle"><h2>${echo?(hear?'听辨航线':'拼音航线'):'花店订单簿'}</h2>${flowLine()}<span>${I('Star',21)} ${progress(mode)} / 27</span></div>
 ${labels.map((v,j)=>`<div class="levels-row" role="group" aria-label="${v}"><div class="level-group">${I((echo?['AudioLines','Signpost','Lamp']:['Sprout','Mail','Store'])[j],26)}<b>${v}</b></div>${levels.slice(j*3,j*3+3).map(([t,d],k)=>{
  let l=j*3+k;return btn((echo?'e:':'f:')+l,`<div><span>${two(l+1)}</span>${stars(S.levels[mode][l])}</div>${echo?streamMini(l):flowerMini(l)}<strong>${t}</strong>`,'level-tile'+(last?.l===l&&!last.done?' inPlay':''),t+'　'+(echo?ECHO[l][3]:F_LEVELS[l][2]))}).join('')}</div>`).join('')}</section>`)
}
function winGame(type,g){
 const e=type==='e',mode=e?(g.listen?'ear':'text'):'shop';
 if(!g.done){
  g.done=true;g.stars=1+Number(g.steps<=g.par)+Number(g.miss===0&&!g.tips);
  const prev=S.levels[mode][g.l]||0;S.levels[mode][g.l]=Math.max(g.stars,prev);store();
 }
 showAward(type,g,true)
}
function quickGuide(){
 dialog('quick',`<h2>Quick start</h2>
 <div class="rule"><i>1</i><div><h3>回声小径 · Echo Trail</h3><p>Choose 拼音 for written pinyin or 听辨 for sound. Change just the initial (声母), final (韵母) or tone (声调). Select a stone, then 起飞 to jump. In text mode you can drag the crane. Collect any lanterns before landing at the flag.</p></div></div>
 <div class="rule"><i>2</i><div><h3>街角花店 · Corner Florist</h3><p>Tap flowers to fill orders. 红 is red, 白 is white and 黄 is yellow. Use the translation icon on a ticket. From level 3, select one stem in each of two bouquets to swap. Use 打包送出 to deliver.</p></div></div>
 <div class="rule"><i>3</i><div><h3>第七张合照 · The Seventh Photo</h3><p>Choose 简明 for easier Chinese. Tap a sign to walk there. Gold markers show your next stop. Check your bag (随身包), arrange photos, write a message, then frame a picture at the bus stop.</p></div></div>
 <details class="fold"><summary>How stars work</summary><p>One star for finishing, one for matching the fewest moves, and one for no mistakes or hints. Open the question mark for free help. Xiao An can give a clue on request.</p></details>
 <div class="actions">${pill('close','Got it','Check','blue')}</div>`,'wide')
}
function forgetProgress(){
 dialog('forget',`<h2>清除游戏进度？</h2><p>这会清除本窗口的三款游戏进度、星星、挑战记录、相册和卡片文字。${connected?'自习室的练习记录与导出的图片会保留。':'已经导出的图片会保留。'}此操作无法撤销。</p><div class="actions">${pill('close','取消','ArrowLeft')+pill('confirmedForget','确认清除','Trash2','blue')}</div>`)
}
function clearLocal(){
 try{if(!connected)localStorage.removeItem(SAVE_KEY);broken=false;writable=true}catch(e){message('无法清除浏览器的存档，请检查本地存储权限。');return}
 stopVoice();endCapture();S={...freshState(),night:S.night,lowMotion:S.lowMotion,style:S.style};playing=false;hear=false;recordSet=[];recordReturn='';lastEnding=null;albumView=null;home();message('本档案的游戏进度已清除。')
}
