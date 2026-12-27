// Shared desktop navigation. The study language is independent from lesson content.
const qc=()=>P.campus;
const sceneInk=(n,cls='')=>`<span class="zyScene in${n} ${cls}" aria-hidden="true"><i></i></span>`;
const sceneFor=e=>e.page==='noteRoom'||e.page==='lens'||e.page==='games'?sceneInk(e.key==='milk'?2:e.key==='home'&&e.page!=='games'?3:e.page==='games'?1:0,'thumb'):cover(e.art);
const shortAgo=t=>{
 const now=new Date(),d=new Date(t),days=Math.round((new Date(now).setHours(0,0,0,0)-new Date(d).setHours(0,0,0,0))/86400000);
 if(days===0)return (Date.now()-t<65000?tr('刚刚','Now'):d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}));
 if(days===1)return tr('昨天','Yesterday');return d.toLocaleDateString(zh()?'zh-CN':'en',{month:'short',day:'numeric'})
};
const workRoutes=()=>[
 ['House','自习室','Home','go:home','home',0],['BookOpen','课程','Courses','go:courses','courses',1],['AudioLines','语音','Sounds','go:voice','voice',2],['ClipboardList','HSK 备考','HSK prep','go:exam','exam',3],['Gamepad2','游戏室','Games','go:games','games',6],
 ['BookA','词典','Dictionary','go:dict','dict',4],['Languages','翻译','Translate','go:translate','translate',7],['BookOpenText','阅读','Reading','go:materials','materials',8],['MessagesSquare','对话','Conversation','go:practice:talk','talk',9],['PenLine','写作','Writing','go:practice:write','write',10],
 ['NotebookTabs','复习','Review','go:river','river',5],['History','最近打开','History','go:review:history','history',11]];
function activeRoute(n){
 const {page:p,key:k}=here;
 if(p==='practice')return ['talk','write','translate'].includes(k)?k:k==='read'?'materials':k==='pinyin'?'voice':'courses';
 if(p==='review')return k==='history'?'history':'river';
 // Shared exercises retain the section they came from, including Back / Forward.
 const origin=trail.findLast(q=>q.page!==p);
 if(['first','basic','order','noteRoom'].includes(p)){
  if(origin?.page==='exam')return 'exam';
  if(origin?.page==='practice'&&['write','talk','read'].includes(origin.key))return origin.key==='read'?'materials':origin.key;
  if(p==='order'&&origin?.page==='writing')return 'write';
 }
 if(p==='noteRoom')return k==='book'?'write':k==='home'?'materials':'talk';
 const alt={article:'materials',chat:'talk',first:'courses',basic:'courses',writing:'write',order:'materials',welcome:'home',lens:'dict',paperSet:'exam',quiz:n===3?'exam':'courses',retrain:'river'};
 return alt[p]||p
}
function desktopShell(n,path,style,inner,extra){
 const links=workRoutes(),active=activeRoute(n),root=links.find(l=>l[4]===active)||links[0];
 if(['translate','materials','talk','write'].includes(active))U.allTools=true;
 const beginner=['0','1'].includes(P.level),minimal=beginner&&!U.allTools&&!['translate','materials','talk','write'].includes(active);
 const locked=here.page==='paperSet'&&!qc().sheets[here.key]?.done;
 const score=focusList().filter(s=>s.rank>=55).length;
 const nav=links.map(([glyph,cn,en,to,k,i])=>tap(to,svg(glyph,20,1.72)+'<b>'+tr(cn,en)+'</b>'+((k==='river'&&score)?gap+'<em>'+score+'</em>':''),'navitem '+(active===k?'on':''),`aria-label="${tr(cn,en)}" title="${tr(cn,en)}" data-nav="${i}" ${active===k?'aria-current="page"':''}`));
 const cap=(a,b)=>'<span class="navCap">'+tr(a,b)+'</span>';
 const crumbs=path.filter((s,i,a)=>s&&s!==tr(root[1],root[2])&&s!==a[i-1]).map(s=>svg('ChevronRight',15,1.7)+'<span>'+esc(s)+'</span>').join('');
 const extraTool=minimal?nav[5]+tap('toolsMore',svg('LayoutGrid',18)+tr('全部工具','All tools')+gap+svg('ChevronDown',14),'navitem'):nav.slice(5,10).join('');
 return `<div class="app zystudio ${style} ${zh()?'':'english'} ${minimal?'fewtools':''}">
 <aside class="rail zySide"><button class="zyLogo"${hot('go:home',tr('自习室','Home'))}><img alt="" src="${ART.gold}"><span>知言<small>ZHIYAN</small></span></button>
 <nav class="zyMenu">${nav.slice(0,5).join('')}${cap('学习工具','Tools')}${extraTool}${cap('我的学习','My study')}${nav.slice(10).join('')}</nav>${gap}
 <div class="railSettings">${item('Settings',tr('设置','Settings'),'settings','',20,tr('设置','Settings'))}</div>
 <button class="account"${hot('account',tr('个人档案与导出','Profile & export'))}>${av(P.name?'':zh()?'学':'G')}<div><b>${headName()}</b><small data-save-line>${saveLabel()}</small></div>${gap}${svg('ChevronsUpDown',15)}</button></aside>
 <div class="workspace"><header class="frame zyFrame">
 ${item('ChevronLeft','',trail.length?'back':'','navback',20,tr('返回','Back'))}
 ${item('ChevronRight','',ahead.length?'forward':'','navback',20,tr('前进','Forward'))}${sep}
 <div class="crumbs">${tap(root[3],tr(root[1],root[2]))}${crumbs}</div>
 ${gap}${extra}${locked?'':tap('universal',svg('Search',17)+tr('查询单词或句子','Search words or sentences')+gap+'<kbd>Ctrl K</kbd>','zySearch')}
 ${locked?'':tap(here.page==='noteRoom'?'noteGuide':here.page==='retrain'?'trainClue':here.page==='river'?'guideHere':'coach',an()+'<span>'+tr('小安','Coach')+'</span>','coachTrigger','aria-label="'+tr('小安助教','Learning coach')+'"')}
 ${item('Languages',zh()?'中':'EN','language','zyIcon',19,tr('切换界面语言','Switch language'))}
 ${item(soundOK?'Volume2':'VolumeX','', 'sound','zyIcon',19,soundOK?tr('关闭声音','Mute'):tr('静音中','Muted'))}
 ${item(qc().night?'Moon':'Sun','','theme','zyIcon',20,qc().night?tr('切换至白天','Light theme'):tr('切换至夜晚','Dark theme'))}
 </header><main id="main">${inner}</main></div></div>`
}
on('toolsMore',()=>{U.allTools=!U.allTools;draw('change')});
on('theme',()=>{qc().night=!qc().night;changed();draw('theme');animate(one('.zyHero .dayPane'),[{opacity:.3},{opacity:1}],490)});
on('universal',()=>{
 if(here.page==='paperSet'&&!qc().sheets[here.key]?.done)return;
 modal('search',tr('查词与翻译','Search & translate'),`<div class="zyFind"><div>${svg('Search',20)}${textin('deskQuery','',tr('输入单词或句子','Type a word or a sentence'),500)}${btn(tr('查询','Search'),'deskSearch','','small')}</div></div>
 <div class="row findLinks">${item('Languages',tr('翻译','Translate'),'deskTrans','green')}${gap}${item('BookMarked',tr('生词本','Word list'),'go:review:vocab','muted')}</div>
 <div class="sampleLine">${['我还没还书。','琢磨','我得跑得快一点。','周六我也没时间。'].map((s,i)=>tap('deskSample:'+i,s)).join('')}</div>`);
 focusField('deskQuery')
});
on('deskTrans',()=>{P.translation=safeValue('deskQuery',500);U.translation=null;go('translate');if(P.translation)run('translateNow')});
on('deskSearch',()=>{let z=safeValue('deskQuery',500).trim();if(!z)return focusField('deskQuery');studyLookup(z)});
on('deskSample',i=>studyLookup(['我还没还书。','琢磨','我得跑得快一点。','周六我也没时间。'][i]));
function eraseRecent(i){return item('Trash2','','forgetRecent:'+i,'removeRecent',17,tr('从最近打开中移除','Remove from history'))}
function historyRow(e,i){
 return `<div class="zyRecent">${tap('history:'+i,`<span class="zyThumb">${sceneFor(e)}</span><div><b>${esc(slice(e.title,28))}</b><small>${esc(e.sub)}</small></div>${gap}<em>${shortAgo(e.at)}</em>`,'row recallRecent')}${eraseRecent(i)}</div>`
}
function undoBtn(){return U.undoRecent?item('Undo2',tr('撤销移除','Undo'),'undoRecent','green',17):''}
function historyTools(){return `<div class="row recentTools">${undoBtn()}${gap}${P.history.length?item('ListX',tr('清空最近记录','Clear history'),'clearRecent','muted',17):''}</div>`}
on('clearRecent',()=>caution(tr('清空最近打开？','Clear history?'),tr('草稿、错题、对话和游戏进度都会保留。','This only removes shortcuts. Your work and progress stay here.'),'forgetRecent:all',tr('清空','Clear')));
on('forgetRecent',i=>{
 const batch=i==='all',rows=batch?P.history.slice():[P.history[+i]].filter(Boolean);
 if(!rows.length)return;closePanel();
 U.undoRecent={rows,last:P.last,stamp:Date.now()};P.history=P.history.filter(e=>!rows.includes(e));
 if(P.last&&rows.some(e=>samePlace(P.last,e)))P.last=P.history.find(e=>!['dict','translate','lens'].includes(e.page))||null;
 changed();draw('change');if(!['home','review'].includes(here.page))snackUndo()
});
function snackUndo(){const e=$('notice');clearTimeout(toastTimer);e.innerHTML=esc(tr('已移除','Removed'))+'　'+undoBtn();e.classList.add('open');toastTimer=setTimeout(()=>e.classList.remove('open'),5500)}
on('undoRecent',()=>{
 const old=U.undoRecent;if(!old)return;
 const valid=h=>!({chat:P.convos,writing:P.drafts,article:P.files}[h.page])||({chat:P.convos,writing:P.drafts,article:P.files}[h.page]).some(x=>x.id===h.key);
 P.history.push(...old.rows.filter(h=>valid(h)&&!P.history.some(t=>samePlace(h,t))));P.history.sort((a,b)=>b.at-a.at);P.history=P.history.slice(0,54);
 if(old.last&&P.history.some(x=>samePlace(x,old.last))&&(!P.last||P.last.at<old.stamp))P.last=old.last;
 delete U.undoRecent;$('notice').classList.remove('open');changed();draw('change')
});

// No artificial practice history on first launch.
const firstRunGoals=()=>[
 ['AudioLines','拼音入门','Pinyin','你好！我叫小安。','Hello! I’m Xiao An.','0','go:voice'],
 ['MessagesSquare','日常中文','Everyday Chinese','说话、读写与交流','Reading and conversation','3','go:noteRoom:book'],
 ['ClipboardList','HSK 备考','HSK practice','按级别练习','Practice by level','4','go:exam']
];
view('welcome',()=>shell(0,[],'welcomeRoom',`<div class="windDoor zyContent"><header class="zyTitle"><h1>${tr('欢迎使用知言','Welcome to Zhiyan')}</h1>${gap}${tap('setupProfile','<i></i>'+tr('本机自动保存','Auto-save')+'<b>'+ (auto?tr('开','On'):tr('关','Off'))+'</b>','saveWelcome','aria-label="'+tr('本机学习档案与自动保存','Local learning profile')+'"')}${item('FolderOpen',tr('导入学习档案','Import profile'),'import','muted')}</header>
 <div class="windColumns"><div class="zyCard openingMenu"><div class="zyTitle"><h3>${tr('学习目标','Study goals')}</h3>${gap}${item('',tr('跳过','Skip')+svg('ChevronRight',15),'doorSkip','muted')}</div>
 ${firstRunGoals().map(([ic,t,en,desc,ex],i)=>tap('door:'+i,svg(ic,24)+'<span><b>'+tr(t,en)+'</b><small>'+tr(desc,ex)+'</small></span>'+gap+svg((U.goal??1)===i?'CircleDot':'Circle',20),'goalChoice '+((U.goal??1)===i?'selected':''),'aria-pressed="'+((U.goal??1)===i)+'"')).join('')}
 ${gap}<div class="row">${item('Languages',tr('English','简体中文'),'language','muted')}${gap}${btn(tr('开始学习','Start lesson'),'doorStart')}</div></div>
 <div class="zyCard doorArt">${sceneInk(1)}<div class="doorFlower"><span>huā<b>花</b></span>${sep}<div><b>flower</b>${item('BookOpen',tr('图解词典','Picture dictionary'),'go:lens:flower','green',18)}</div></div></div>
 </div></div>`));
on('door',k=>{U.goal=+k;draw('tabs')});
on('doorSkip',()=>{P.started=true;qc().first=false;changed();go('home','','reset')});
on('doorStart',()=>{
 const r=firstRunGoals()[U.goal??1];P.intro=r[1];P.level=r[5];P.started=true;qc().first=false;changed();
 here={page:'home',key:''};trail=[];ahead=[];run(r[6])
});
function nextStart(){
 if(P.last&&views.has(P.last.page))return [P.last.sub,P.last.title,tr('继续学习','Continue'),'resume'];
 if(P.level==='0')return [tr('拼音课','Pinyin'),'你好！我叫小安。',tr('开始学习','Start lesson'),'go:voice'];
 if(['1','2'].includes(P.level))return [tr('图解词典','Picture dictionary'),tr('图书馆','At the library'),tr('开始学习','Start lesson'),'go:lens:book'];
 if(['5','6'].includes(P.level))return [tr('朋友之间','Between friends'),tr('那杯热豆浆','A cup of soy milk'),tr('开始学习','Start lesson'),'go:noteRoom:milk'];
 if(P.level==='7-9')return [tr('阅读与表达','Read and write'),tr('故乡的小事','A detail from home'),tr('开始学习','Start lesson'),'go:noteRoom:home'];
 return [tr('消息改写','Everyday writing'),tr('还书时间','Returning a book'),tr('开始学习','Start lesson'),'go:noteRoom:book']
}
view('home',()=>{
 const [tag,heading,action,route]=nextStart();
 const picks=focusList(),top=picks[0],n=focusCard(top);
 const history=P.history.slice(0,3);
 return shell(0,[],'deskRoom',`<div class="studyDesk">
 <div class="zyHero"><div class="dayPane"></div><div class="heroNote">
 <label>${svg('BookOpen',20)}${esc(slice(tag,32))}</label><h1>${esc(slice(heading,23))}</h1>
 <div class="row">${btn(action,route,'ArrowRight','sunKey')}</div></div></div>
 <div class="zyWindows"><section class="zyCard recentPane"><div class="zyTitle">${svg(history.length||U.undoRecent?'History':'BookOpen',21)}
 <h2>${history.length||U.undoRecent?tr('最近打开','History'):tr('推荐课程','Featured lessons')}</h2>${gap}${undoBtn()}${item('',(history.length||U.undoRecent?tr('全部记录','View all'):tr('全部课程','Courses'))+svg('ChevronRight',15),history.length||U.undoRecent?'go:review:history':'go:courses','muted')}</div>
 ${history.length?history.map(historyRow).join(''):U.undoRecent?'<div class="recordBlank">'+tr('暂无记录','No recent items')+'</div>':starterRows()}</section>
 <section class="zyCard advicePane"><div class="zyTitle">${svg('Lightbulb',21)}<h2>${tr('小安的建议','From An')}</h2>${gap}${item('Ellipsis','','guideHere','muted',20,tr('查看依据','Details'))}</div>
 <div class="adviceBody">${an('',n.mood)}<div><h3>${esc(n.title)}</h3><p>${esc(n.desc)}</p></div></div>
 <div class="row adviceFoot">${item(top?'History':'GraduationCap',top?tr('上次作答','My answer'):tr('学习目标','My goal'),top?n.more:'levels','muted',17)}${gap}${btn(n.label,n.route,'ArrowRight','outline small')}</div></section>
 </div></div>`)
});
function starterRows(){
 const list=[
 [0,'图书馆','At the library','图解词典','Picture dictionary','go:lens:book'],
 [1,'花店','The flower shop','游戏室','Games','go:games:shop'],
 [3,'杂诗三首·其二','A poem by Wang Wei','阅读','Reading','go:noteRoom:home'],
 [2,'那杯热豆浆','A cup of soy milk','对话','Conversation','go:noteRoom:milk'],
 [0,'还书时间','Returning a book','写作','Writing','go:noteRoom:book']];
 const ids=['0','1','2'].includes(P.level)?[0,1,4]:['5','6','7-9'].includes(P.level)?[3,2,4]:[0,1,2];
 return ids.map(i=>{const [n,z,en,k,ke,path]=list[i];return tap(path,'<span class="zyThumb">'+sceneInk(n,'thumb')+'</span><div><b>'+tr(z,en)+'</b><small>'+tr(k,ke)+'</small></div>'+gap+svg('ChevronRight',16),'recallRecent row sampler')}).join('')
}
