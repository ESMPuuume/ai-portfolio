function mini(type){
 const count=type==='first'?CUR.photos.length:CUR.glyphs.length;
 if(!U[type]){
  const index=(P.progress[type]||0)%count;
  U[type]={index,pick:-1,hint:false,failed:false,ok:false};
 }
 const state=U[type];return {...state,n:count,q:type+state.index,ref:state}
}
function noteMini(page){
 const st=mini(page),first=page==='first';
 rememberEntry(first?'选图认词':'认识汉字',tr(first?'图片与词语':'形旁与字义',first?'Pictures & words':'Characters'),first?'noodles':'room')
}
function miniLog(type,st,answer,ok,hint=false){
 const first=type==='first',c=CUR.photos[st.index],g=CUR.glyphs[st.index];
 const data={k:first?'P01':'P02',q:st.q,src:first?'选图认词':'认识汉字',text:first?c[0]+' · '+c[1]:g[1]+g[3],a:answer,why:first?c[3]+' · '+c[4]:g[7].find(t=>t[2]===g[1])[4]};
 if(hint)record({...data,out:'hint'});else graded(data,ok,st.hint);
 if(ok){P.progress[type]=st.index+1;changed()}
}
const nextMini=(type,st)=>btn(st.index===st.n-1?tr('完成本课','Finish'):tr('下一题','Next'),'nextMini:'+type,'ArrowRight','big');
on('nextMini',type=>{
 const st=mini(type);if(!st.ok)return;
 delete U[type];
 if(st.index===st.n-1){
  modal('finish',tr('这节课完成了！','Lesson complete!'),`<div class="finishLesson">${an()}<h3>${tr('你刚练过的内容','What you practised')}</h3><p>${(type==='first'?CUR.photos.map(p=>p[0]):CUR.glyphs.map(g=>g[1])).join('　·　')}</p></div>
  <div class="row modalFooter">${btn(tr('选下一课','Courses'),'go:courses','','outline') }${gap}${btn(tr('换题试试','Try a new question'),'focus:'+(type==='first'?'P01':'P02'))}</div>`);return
 }
 noteMini(type);draw('next')
});
view('first',()=>{
 const st=mini('first'),[w,p,en,chunk,py,trans,img,hintEN,hint]=CUR.photos[st.index],yes=st.ok;
 const order=[[0,1,2],[2,1,0],[2,0,1],[0,2,1],[1,0,2]][st.index];
 const picked=st.pick!==-1,bad=st.failed;
 return shell(1,[tr('从零开始','First words'),tr('早餐','Breakfast')],'starter '+(zh()?'starterCN ':'')+(picked&&!bad&&!yes?'picking':''),`<section class="firstBody">
 <div class="row lede"><b>${tr('第 1 课','Lesson 1')}</b>${sep}<span>${tr('选图认词','Picture match')}</span>${gap}<div class="row meter">${st.index+1} / ${st.n} ${prog(st.index+1,st.n)}</div></div>
 <h1>${tr('选出对应的图片','Choose the matching picture')}</h1><div class="cue"><div class="han"><small>${p}</small>${w}</div><i></i><div class="gloss">${en}</div>
 ${termSpeaker('phrase'+['tea','apple','bun','drink','eat'][st.index],p)}${tap('lookupPhoto',svg('BookOpenText',24),'hear','aria-label="'+tr('看读音和用法','Read a word note')+'" title="'+tr('看读音和用法','Word note')+'"')}</div>
 <div class="words">${order.map((idx,i)=>{
 const active=st.pick===idx&&!bad,err=bad&&idx===st.pick;
 return tap(yes?'':'pickPhoto:'+idx,`<span class="index">${'ABC'[i]}</span><i>${active?svg('Check',16,3):err?svg('X',15,2.5):''}</i><div class="wordpic n${idx} ${st.index>=3?'sceneWord':''}"></div>`,'pickword '+(active?'current':err?'oops':''),'aria-label="'+('ABC'[i])+'" aria-pressed="'+active+'"')
 }).join('')}</div>
 ${yes||bad||st.hint?`<div class="wordhint ${yes?'tipright':''}">${an()}<div><b>${yes?tr('选对了！','That’s right!'):bad?tr('再试一次。','Try again.'):tr('提示','Hint')}</b><span>${yes?chunk+'　'+py+'　·　'+trans:tr(hint,hintEN)}</span></div></div>`:''}
 </section><div class="foot">${yes?item('BookmarkPlus',tr('存到生词本','Save word'),'savePhoto','green',19):item('Lightbulb',tr('提示','Hint'),!st.hint?'miniHint:first':'','green',19)}${gap}${yes?nextMini('first',st):btn(tr('检查答案','Check answer'),picked&&!bad?'checkPhoto':'','Check','big '+(picked&&!bad?'':'pending'))}</div>`)
},(key,kind)=>{if(['enter','back','in'].includes(kind))noteMini('first')});
on('miniHint',type=>{const s=mini(type);if(s.hint||s.ok)return;s.ref.hint=true;miniLog(type,s,'',false,true);draw('help')});
on('pickPhoto',v=>{const s=mini('first');if(s.ok)return;s.ref.pick=+v;s.ref.failed=false;draw('choose')});
on('lookupPhoto',()=>{const s=mini('first'),c=CUR.photos[s.index];if(!s.ok&&!s.hint)run('miniHint:first');wordDialog(c[0],c[3],c[1],c[2],'P01')});
on('savePhoto',(a,b,el)=>{const c=CUR.photos[mini('first').index];saveWord(c[0],c[3],c[1],c[2],'P01',el)});
on('checkPhoto',()=>{
 const s=mini('first');if(s.pick<0||s.failed||s.ok)return;
 const ok=CUR.photos[s.index][6]===s.pick;
 miniLog('first',s,['苹果','茶','包子'][s.pick],ok);
 s.ref.ok=ok;s.ref.failed=!ok;draw(ok?'done':'feedback')
});
view('basic',()=>{
 const st=mini('basic'),[part,goal,py,rest,rpy,en,art,choices]=CUR.glyphs[st.index],c=choices[st.pick];
 const end=c?c[2]:'？';
 return shell(1,[tr('基础中文','Basics'),tr('认识汉字','Characters')],'hanzi',`
 <div class="hzTop row"><h1>${tr('偏旁与汉字','Building characters')}</h1>${gap}${st.index+1} / ${st.n} ${prog(st.index+1,st.n)}</div>
 <div class="hzPractice"><section class="hzContext"><div class="hzScene">${cover(art)}</div>
 <div class="hzEx"><span class="hzUnit askH"><small>${py}</small>${st.ok?goal:'＿'}</span><span class="hzUnit"><small>${rpy}</small>${rest}</span></div><p>${en}</p>${st.ok?phPlay('phrase'+['hanziHi','hanziFish','hanziMom','hanziFull'][st.index],tr('听例句','Listen')):''}</section>
 <section class="hzAnswer panel"><h2>${tr('哪个偏旁能和“'+part+'”组成句子里缺的字？','Which part goes with '+part+' to make the missing character?')}</h2>
 <div class="compose row"><div class="field faded">${c?c[0]:'?'}</div>${svg('Plus',26)}<div class="field">${part}</div>${svg('Equal',26)}<div class="field accentH ${st.failed?'miss':''}">${end}</div></div>
 <div class="hzoptions">${choices.map(([x,m],i)=>tap(st.ok?'':'radical:'+i,`<b>${x}</b><span>${m}</span>`,'hzChoice '+(st.pick===i?(st.ok?'selected':'miss'):''),'aria-pressed="'+(st.pick===i)+'"')).join('')}</div>
 <div class="hzExplain row">${c||st.hint?an():''}<div>${c?`${c[2]}（${c[3]}）　${c[4]}<small>${st.ok?tr('选对了！连起来读一读。','Correct! Read it in the sentence.'):tr('看看字的意思，再换一个偏旁。','Check the meaning. Try another part.')}</small>`:st.hint?esc(choices.find(t=>t[2]===goal)[1])+' <small>'+tr('找和这个意思有关的偏旁。','Look for a part with this meaning.')+'</small>':''}</div></div>
 </section></div><div class="foot">${st.ok?item('BookmarkPlus',tr('存到生词本','Save word'),'saveGlyph','green'):item('Lightbulb',tr('提示','Hint'),!st.hint?'miniHint:basic':'','green')}${gap}${st.ok?nextMini('basic',st):btn(tr('下一题','Next'),'','ArrowRight','big pending')}</div>`)
},(key,kind)=>{if(['enter','back','in'].includes(kind))noteMini('basic')});
on('radical',i=>{
 const st=mini('basic');if(st.ok||+i===st.pick)return;
 const g=CUR.glyphs[st.index],c=g[7][+i],yes=c[2]===g[1];
 miniLog('basic',st,c[2],yes);st.ref.pick=+i;st.ref.ok=yes;st.ref.failed=!yes;draw('choose')
});
on('saveGlyph',(a,b,el)=>{const g=CUR.glyphs[mini('basic').index];saveWord(g[1],g[1]+g[3],g[2],g[7].find(c=>c[2]===g[1])[4],'P02',el)});
