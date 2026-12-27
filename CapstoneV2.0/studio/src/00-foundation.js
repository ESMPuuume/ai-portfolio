// UI composition. Dynamic strings always enter HTML through esc().
const $=id=>document.getElementById(id),one=(sel,el=document)=>el.querySelector(sel),all=(sel,el=document)=>[...el.querySelectorAll(sel)];
const L=window.Learner,T=makeTeaching(CUR,DATA,QUIZ,HINTS22),R=makeReading(window.pinyinPro,DATA),personal=makePersonal(R),variation=makeVariation(ZY,Meaning),A=$('app');
const loadArchive=window.archiveReader(L,T,CUR);
const native=location.origin==='https://zhiyan-studio.example'&&!!window.chrome?.webview,host=native?window.chrome.webview:null;
const $now=()=>Date.now(),uid=(letter='u')=>letter+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=(x='')=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const slice=(s,n=48)=>[...String(s??'')].length>n?[...String(s)].slice(0,n).join('')+'…':String(s??'');
const idKey=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.codePointAt(0),16777619)}return 'x'+(h>>>0).toString(36)};
const fmt=(n,p='2-digit')=>new Date(n).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:p,minute:'2-digit',hour12:false});
const percent=(a,b)=>Math.max(0,Math.min(100,Math.round(a/Math.max(1,b)*100)));
const svg=(name,w=20,stroke=1.85,cls='')=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${stroke}" class="i ${cls}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${GLYPH[name]||GLYPH.Circle}</svg>`;
const hot=(to,label='')=>to?` data-do="${esc(to)}"${label?' aria-label="'+esc(label)+'" title="'+esc(label)+'"':''}`:'';
const tap=(to,label,cls='',attr='')=>`<button class="${cls}"${hot(to)} ${to?'':'disabled'} ${attr}>${label}</button>`;
const item=(name,txt='',to='',cls='',sz=18,tip='')=>tap((to||''),(name?svg(name,sz):'')+txt,'line '+cls,tip?'aria-label="'+esc(tip)+'" title="'+esc(tip)+'"':'');
const btn=(txt,to='',right='ArrowRight',cls='',left='')=>tap(to,(left?svg(left,19,2):'')+txt+(right?svg(right,19,2):''),'btn '+cls);
const an=(classN='',n=0)=>`<span class="an chibi q${n} ${classN}" aria-hidden="true"></span>`;
const cover=(id,cls='')=>`<img alt="" draggable="false" class="art ${cls}" src="${Object.hasOwn(ART,id)?ART[id]:ART.afternoon}">`;
const av=(txt)=>`<span class="av">${esc(txt||Array.from(P.name||tr('我','Me'))[0])}</span>`;
const pin=(glyph,cls='')=>`<span class="roundI ${cls}">${svg(glyph,22,1.9)}</span>`;
const gap='<span class="grow"></span>',sep='<i class="vsep"></i>';
const prog=(num,den)=>`<span class="track" role="progressbar" aria-valuenow="${percent(num,den)}" aria-label="进度"><i style="width:${percent(num,den)}%"></i></span>`;
const logo=(big=false)=>`<div class="brand ${big?'big':''}"><img alt="" src="${ART.bird}"><strong>知言</strong></div>`;
const sampleHint=()=>`<small class="demoTag">${tr('自编练习','Original practice')}</small>`;
const empty=(title,expl,button='')=>`<div class="empty">${an()}<h3>${esc(title)}</h3><p>${esc(expl)}</p>${button}</div>`;
const field=(id,txt,place,max=500,cls='',rows=1)=>`<textarea id="${id}" rows="${rows}" maxlength="${max}" placeholder="${esc(place)}" aria-label="${esc(place)}" class="${cls}" spellcheck="false" autocomplete="off" autocorrect="off">${esc(txt)}</textarea>`;
const textin=(id,txt,place,max=180,cls='')=>`<input type="text" id="${id}" value="${esc(txt)}" maxlength="${max}" placeholder="${esc(place)}" aria-label="${esc(place)}" spellcheck="false" autocomplete="off" class="${cls}">`;
const safeValue=(id,n=4000)=>L.trim($(id)?.value||'',n);
const feedbackIcon=(ic,txt)=>`<b class="row">${svg(ic,19)}${esc(txt)}</b>`;
const spin=txt=>`<span class="loading"><i></i><i></i><i></i> ${esc(txt)}</span>`;
const NAV=[['House','首页','Home','home'],['BookOpen','课程','Courses','courses'],['Target','专项练习','Practice','practice'],['GraduationCap','HSK 备考','HSK prep','exam'],['PanelsTopLeft','学习工具','Tools','dict'],['NotebookTabs','我的学习','My study','review']];
let P=L.fresh(),here={page:'welcome',key:''},trail=[],ahead=[],U={},frame=0,sessionId=1,playing=null,soundOK=false;
const views=new Map(),commands=new Map(),inputs=new Map(),mounts=new Map();
const view=(key,fn,mount)=>{views.set(key,fn);if(mount)mounts.set(key,mount)};
const on=(key,fn)=>{if(commands.has(key))throw Error('duplicate '+key);commands.set(key,fn)};
const bind=(id,fn)=>inputs.set(id,fn);
const zh=()=>P.lang==='zh',tr=(cn,en)=>zh()?cn:en;
const levelText=(full=true)=>P.level==='0'?tr('零基础','Beginner'):'HSK '+P.level.replace('-','–')+(full?tr(' 级',''):'');
const topic=k=>T.topics[k]||null;
const headName=()=>esc(P.name||(auto?tr('我的档案','My profile'):tr('访客','Guest')));
const language=()=>item('Globe2',tr('English','简体中文'),'language','language',17);
function shell(n,path,style,inner,extra=''){return desktopShell(n,path,style,inner,extra)}
let toastTimer=0,modalId='',mEpoch=0;
function say(message,ms=3000){
 const n=$('notice'),box=$('panel').open?$('panel'):document.body;if(n.parentNode!==box)box.append(n);clearTimeout(toastTimer);n.textContent=message;n.classList.add('open');toastTimer=setTimeout(()=>n.classList.remove('open'),ms);
}
function modal(id,title,html,wide=''){
 const p=$('panel');mEpoch++;modalId=id;
 if(p.contains($('notice')))document.body.append($('notice'));
 p.className=wide;p.innerHTML=`<div class="modalTop"><h2 id="panelTitle">${esc(title)}</h2>${gap}${item('X','','close','muted',21,tr('关闭','Close'))}</div><div class="modalBody" id="modalBody">${html}</div>`;
 if(!p.open)p.showModal();p.scrollTop=0;p.querySelector('[autofocus]')?.focus();animatePanel(p)
}
function closePanel(){mEpoch++;modalId='';if($('panel').open)$('panel').close();if($('panel').contains($('notice')))document.body.append($('notice'))}
function caution(title,body,go,label){modal('confirm',title,`<p class="subcopy">${esc(body)}</p><div class="row modalFooter">${gap}${btn(tr('取消','Cancel'),'close','','outline')}${btn(esc(label),go,'','danger')}</div>`)}
function guarded(){const token=frame,currentSession=sessionId;return ()=>token===frame&&currentSession===sessionId}
function samePlace(a,b){return a?.page===b?.page&&a?.key===b?.key}
function rememberEntry(title,sub,art='room',page=here.page,key=here.key,asContinue=true){
 const row={page,key,title:L.trim(title,55),sub:L.trim(sub,38),art:Object.hasOwn(ART,art)?art:'room',at:Date.now()};
 P.history=[row,...P.history.filter(e=>!samePlace(e,row))].slice(0,54);
 if(asContinue)P.last=row;
 changed()
}
function openEntry(h){
 if(!h||!views.has(h.page))return go('home');
 if(h.page==='chat'&&!P.convos.some(x=>x.id===h.key)||h.page==='writing'&&!P.drafts.some(x=>x.id===h.key)||h.page==='article'&&!P.files.some(x=>x.id===h.key)){say(tr('这份内容已移除。','That item was removed.'));return}
 P.history=[{...h,at:Date.now()},...P.history.filter(x=>!samePlace(h,x))].slice(0,54);
 if(!['dict','translate','lens'].includes(h.page))P.last=P.history[0];
 changed();
 if(h.page==='lens'&&h.key==='return'&&h.title?.includes('还没还'))U.lensLine=h.title;
 if(h.page==='translate'&&h.title){P.translation=h.full||h.title;U.translation=null}
 if(h.page==='dict'&&h.title){P.query=h.title;U.queried=h.title;U.picked=null}
 go(h.page,h.key)
}
function go(page,key='',mode='push'){
 if(page==='write')return writeLanding();
 if(page==='dict'&&key&&U.dictPages?.[key]){const x=U.dictPages[key];P.query=x.query;U.queried=x.text;U.queryIdx=x.i;U.picked=null}
 if(page==='translate'&&key&&U.transPages?.[key]){const z=U.transPages[key];P.translation=z.text;U.translation=z}
 if(!views.has(page)){say(tr('请从当前目录重新选择。','Choose an entry from the menu.'));return}
 const next={page,key:String(key||'')};
 if(here.page==='retrain'&&['dict','translate','lens','river'].includes(page)&&here.key&&U.trial?.[here.key]&&!U.trial[here.key].result)U.trial[here.key].hint=true;
 if(here.page==='paperSet'&&page!=='paperSet'&&paperState()&&!paperState().done&&['dict','translate','lens','river'].includes(page))paperState().assisted=true;
 if(page==='paperSet'&&key!==here.key)delete U.inspectNo;
 pauseSheet();
 if(samePlace(next,here)){closePanel();return draw('stay')}
 if(mode==='push'){trail.push(here);if(trail.length>54)trail.shift();ahead=[]}
 if(mode==='reset'){trail=[];ahead=[]}
 closePanel();stopAudio();$('notice').classList.remove('open');here=next;
 if(page!=='welcome'&&!P.started){P.started=true;changed()}
 draw(mode==='return'?'back':mode==='forward'?'in':'enter');
}
function moveBack(){if(!trail.length)return;const q=trail.pop();ahead.push(here);go(q.page,q.key,'return')}
function moveForward(){if(!ahead.length)return;const q=ahead.pop();trail.push(here);go(q.page,q.key,'forward')}
function focusField(id,tail=false){const t=$(id);if(!t)return;t.focus({preventScroll:true});if(tail&&'value'in t)t.setSelectionRange(t.value.length,t.value.length)}
function draw(kind='stay'){
 const enter=['enter','in','back'].includes(kind);
 const previous=one('#main'),top=previous?.scrollTop||0;
 const focused=!enter&&document.activeElement?.id?document.activeElement:null;
 const focus=focused?.matches('textarea,input')?[focused.id,focused.selectionStart,focused.selectionEnd,focused.scrollTop]:null;
 const before=beforeDraw(kind);frame++;
 document.documentElement.classList.toggle('night',P.campus.night);
 document.documentElement.lang=zh()?'zh-CN':'en';setScale();
 if(noMotion()&&!document.body.classList.contains('reduced'))stopMotion();
 document.body.classList.toggle('reduced',noMotion());
 mountShell(views.get(here.page)(here.key));
 const main=$('main');if(main&&!enter)main.scrollTop=top;
 if(focus&&$(focus[0])){const el=$(focus[0]);el.focus({preventScroll:true});el.setSelectionRange(focus[1],focus[2]);el.scrollTop=focus[3]}
 mounts.get(here.page)?.(here.key,kind);
 if(U.navScroll&&one('.zyMenu'))one('.zyMenu').scrollTop=U.navScroll;
 if(one('.zyMenu'))one('.zyMenu').onscroll=e=>{U.navScroll=e.target.scrollTop};
 syncDesk(before);refreshSave();motion(before,kind);
 if(enter&&main)main.scrollTop=0;
 document.title='知言 · '+(one('.crumbs span:last-child')?.textContent||one('.navitem.on b')?.textContent||tr('中文自习室','Learn Chinese'))
}
function fail(err){
 console.error(err);
 say(tr('这一步暂时未完成，已保留当前内容。','That step could not finish. Your work is still here.'))
}
function run(cmd,el,event){
 if(!cmd)return;
 const [name,...args]=cmd.split(':'),fn=commands.get(name);
 if(!fn)return;
 try{const r=fn(args[0]||'',args[1]||'',el,event,args.slice(2));if(r?.catch)r.catch(fail)}catch(e){fail(e)}
}
on('go',(p,k)=>go(p,k));on('back',moveBack);on('forward',moveForward);on('close',closePanel);
on('history',i=>openEntry(P.history[+i]));on('resume',()=>openEntry(P.last));
on('language',()=>{P.lang=zh()?'en':'zh';changed();closePanel();draw('change')});
$('panel').addEventListener('cancel',e=>{e.preventDefault();closePanel()});
$('panel').addEventListener('click',e=>{if(e.target===$('panel')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
document.addEventListener('input',e=>{try{const el=e.target;inputs.get(el.id)?.(el.value,el,e)}catch(er){fail(er)}});
let lastClick={cmd:'',time:0};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||el.disabled||el.getAttribute('aria-disabled')==='true'||el.closest('[inert]'))return;
 const cmd=el.dataset.do,now=performance.now();e.preventDefault();
 if(now-lastClick.time<280&&cmd===lastClick.cmd&&e.detail>=2)return;
 if(now-lastClick.time<270&&e.detail>1&&lastClick.moved)return;
 const prev=here;lastClick={cmd,time:now};touch(el,e);run(cmd,el,e);lastClick.moved=prev!==here
});
