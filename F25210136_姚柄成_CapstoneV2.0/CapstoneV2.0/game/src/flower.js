'use strict';
const flower=(c,i=0)=>`<i class="stem stem-${c} order${i}" aria-hidden="true"></i>`;
function wrapPaper(n){
 return `<svg class="paper-wrap r${n}" aria-hidden="true" viewBox="0 0 320 222" fill="none">
 <path d="M12 61 99 26 154 64 211 24 308 54 206 205 111 211Z" fill="#cf935a" stroke="#ab6c40" stroke-width="2"/>
 <path d="M16 52 87 64 54 18 213 164 193 197 107 205Z" fill="#ffe9b9"/>
 <path d="M60 28 113 43 173 83 273 10 285 70 209 193 131 193Z" fill="#d0995b"/>
 <path d="M308 44 271 50 294 17 191 69 98 152 112 212 181 192 211 191Z" fill="#fff2d6"/>
 <path d="M298 60 199 199 154 183 91 140 178 106Z" fill="#f6d59e"/>
 <path d="M9 49 108 208 204 188 251 128 150 91Z" fill="#edbf83"/>
 <path d="M11 49 134 116 246 135 248 126 142 87Z" fill="#fff0c9"/>
 <path d="M9 49 113 209 120 207 65 95 155 108Z" fill="#f7ce95"/>
 <path d="M308 44 263 109 205 195 190 200 251 103 147 157 101 136Z" fill="#ffe2ae"/>
 <path d="M73 153 159 162 239 144 225 166 159 181 85 173Z" fill="var(--ribDeep)"/>
 <path d="M74 150 155 157 242 143 228 161 159 174 85 169Z" fill="var(--rib)"/>
 <path d="M146 165 96 192 119 194 116 213 163 173 201 219 205 201 224 199 174 161Z" fill="var(--ribDeep)"/>
 <path d="M164 163Q75 104 101 162Q109 187 162 167Q227 184 223 143Q212 122 164 163Z" fill="var(--rib)" stroke="var(--ribDeep)" stroke-width="2"/>
 <path d="M153 159Q92 127 112 157ZM170 157Q215 125 214 147Z" fill="#fff" opacity=".34"/>
 <rect x="150" y="151" width="25" height="23" rx="7" fill="var(--ribDeep)"/><rect x="151" y="151" width="21" height="21" rx="5" fill="var(--rib)"/>
 </svg>`
}
function shopHelp(){
 dialog('guide',`<h2>街角花店</h2>
 <div class="rule"><i>1</i><div><h3>见习　·　选花</h3><p>点花篮，花会放进当前花束。也可以把花拖到指定包纸上。点花束里的花能取下它。</p></div></div>
 <div class="rule"><i>2</i><div><h3>接单　·　换花</h3><p>第 3 关起，总共就桌上的这些花。点两束里各一枝花，或把一枝拖到另一束的花上，两枝就能互换。</p></div></div>
 <div class="rule"><i>3</i><div><h3>送出　·　改单</h3><p>看不懂可以点订单的译文。遇到缺信息的留言，请向顾客确认。打包时会核对全部订单，临时来电可能改变之前的要求。</p></div></div>
 <div class="actions">${pill('close','知道了','Check','blue')}</div>`,'wide')
}
function startShop(l){
 closeDialog();locked=false;let g=newShop(l);
 S.shop={...g,l,initial:g.rows.slice(),active:0,held:null,steps:0,tips:0,miss:0,edits:[],checked:[],done:false,changed:false,extra:false};
 drawShop(true)
}
function bouquetHtml(g,i){
 const count=g.orders[i].goal.length,current=g.rows[i];
 return `<div class="bunch b${count}" data-drop="${i}">
 <div class="wrapback"></div>${seq(count).map(j=>{
  let c=current[j],on=g.held&&g.held[0]===i&&g.held[1]===j;
  let con=c?flower(c,j):I('Plus',32);
  return btn((c?'bud:'+i+':'+j:'rowF:'+i),con,'bud pos'+j+(on?' held':'')+(!c?' empty':''),c?(g.orders[i].who!=null?names[g.orders[i].who]+'的':'')+colors[c]+'花　'+species[c]:'选择第 '+(i+1)+' 束',(c?'data-drag="bud" data-bud="'+i+','+j+'"':''))
 }).join('')}${wrapPaper(S.ribbon)}<i class="bouquet-shadow"></i></div>`
}
function flowerShopBody(g){
 const c=g.orders.length;
 const cards=g.orders.map((o,i)=>{
  const ask=g.ask&&i===0,chosen=g.active===i&&g.mix,
  mark=g.checked[i]||'';
  return `<div class="order-column ${chosen?'focused':''}" data-drop="${i}">
  <section class="receipt ${mark}"><div class="receipt-top">${cameo(o.who)}
   <div class="buyer"><b>${names[o.who]}</b>${g.changed&&i===0?'<i class="amended">已改</i>':''}</div>
    <div class="space"></div>${ask?pill('askF','询问夏姐','MessageCircle','gold'):icon('gloss:'+i,'Languages','查看译文','translate')}
   </div>
   <div class="order-text">${ask?o.before:o.text.split('。').filter(Boolean).map(part=>part+'。').join('<br>')}</div>
   ${mark?'<div class="order-seal">'+(mark==='ok'?I('CircleCheck',20)+' 合适':I('RotateCcw',20)+' 再调整')+'</div>':''}
  </section>
  ${bouquetHtml(g,i)}
  ${g.mix&&g.orders.length>1?btn('rowF:'+i,I(chosen?'Check':'MousePointer2',23),'select-row '+(chosen?'selected':''),'选择'+names[o.who]+'的花束','aria-pressed="'+chosen+'"'):''}
  </div>`
 }).join('');
 const supplies=g.mix?`<aside class="supply"><h2>今日花材</h2>${['R','W','Y'].map((c,j)=>btn('addBud:'+c,`<i class="supply-art">${flower(c)}</i><div><b>${colors[c]}花</b></div>${I('Plus',27)}`,'supply-bud',species[c]+' · '+['hóng','bái','huáng'][j]+' · 添加'+colors[c]+'花','data-drag="stock"')).join('')}</aside>`:'';
 const full=g.rows.every((v,i)=>v.length===g.orders[i].goal.length);
 return `<div class="worktop ${g.mix?'mix':''} cols${c}">${supplies}${cards}</div>
 ${g.edits.length?icon('undoF','Undo2','撤回','field-tool undo-shop'):''}
 <div class="shop-dock">${craft('deliver','shop',!full)}</div>`
}
function drawShop(first=false){
 const g=S.shop;store();
 const counter=g.steps?'共 '+g.steps+' 步':'';
 if(page!=='shop'||first)screen('shop',`<div class="bench"></div>
 ${head('街角花店','第 '+(g.l+1)+' 关　'+F_LEVELS[g.l][0],'shopMenu','<div class="shop-count">'+counter+'</div>'+icon('resetF','RotateCcw','重玩本关'))}
 <div id="shopArea">${flowerShopBody(g)}</div>`);
 else{$('#shopArea').innerHTML=flowerShopBody(g);$('.shop-count').textContent=counter}
 const title=g.mix?(g.orders.length===1?'给阿宁配花':'两位客人的花束'):g.held?names[g.orders[g.held[0]].who]+'的'+colors[g.rows[g.held[0]][g.held[1]]]+'花　·　换到另一束':g.changed?names[g.orders[0].who]+'的订单有变':'交换花材，完成'+(g.orders.length===2?'两':'三')+'份订单';
 const detail=g.mix?'点花材或拖到花束里。点花束里的花可以取下。':'从两束花里各选一枝，互换位置。也可以把一枝花拖到另一束里的花上。';
 mission(title,detail+(g.ask?'有不清楚的地方，可以问顾客。':'')+'所有订单一起送出。');
 if(g.held){
  for(const el of $$('.bud[data-bud]')){
   const [i,j]=el.dataset.bud.split(',').map(Number);
   if(i!==g.held[0]&&g.rows[i][j]!==g.rows[g.held[0]][g.held[1]])el.dataset.cue='swap'
  }
 }else if(g.ask)cue('[data-do="askF"]');
 else if(g.mix&&g.rows.every((s,i)=>s.length===g.orders[i].goal.length)&&!g.checked.includes('err'))cue('[data-do="deliver"]');
 else if(g.mix&&!g.steps)cue('.supply-bud','choice');
 else if(!g.mix&&!g.edits.length)cue('.bud:not(.empty)','bud')
}
function holdEdit(g){
 g.edits.push(g.rows.slice());if(g.edits.length>80)g.edits.shift();g.held=null;g.checked=[];g.steps++
}
function addBud(c,which){
 const g=S.shop;if(!g.mix||!colors[c])return;
 const i=which??g.active;
 if(g.rows[i].length>=g.orders[i].goal.length){message('这束已满，点花可取下。');return}
 holdEdit(g);g.rows[i]+=c;g.active=i;
 if(g.rows[i].length===g.orders[i].goal.length){const next=g.rows.findIndex((s,k)=>s.length<g.orders[k].goal.length);if(next>=0)g.active=next}
 drawShop();const el=$('[data-bud="'+i+','+(g.rows[i].length-1)+'"]');
 if(!S.lowMotion&&el){el.animate([{translate:'0 -84px',opacity:.1},{translate:'0 5px',opacity:1,offset:.76},{translate:'0 0'}],{duration:310,easing:'ease-out'})}
}
function tapBud(i,j){
 const g=S.shop;if(!g.rows[i]?.[j])return;
 if(g.mix){
  holdEdit(g);g.rows[i]=g.rows[i].slice(0,j)+g.rows[i].slice(j+1);g.active=i;drawShop();return
 }
 if(g.held&&g.held[0]!==i)swapBud(g.held,[i,j]);
 else{g.held=g.held&&g.held[0]===i&&g.held[1]===j?null:[i,j];drawShop()}
}
function swapBud(a,b){
 const g=S.shop;if(g.mix||a[0]===b[0])return;
 if(g.rows[a[0]][a[1]]===g.rows[b[0]][b[1]]){message('两枝同色，花束没有变化。');return}
 holdEdit(g);g.rows=moveBud(g.rows,a,b);drawShop();
 if(S.lowMotion)return;
 const pair=[a,b].map(w=>$('[data-bud="'+w.join(',')+'"]'));
 const r=pair.map(m=>m.getBoundingClientRect()),factor=app.getBoundingClientRect().width/1440;
 pair.forEach((el,j)=>{
  let x=(r[1-j].x-r[j].x)/factor,y=(r[1-j].y-r[j].y)/factor;
  el.style.zIndex=19;
  el.animate([{translate:x+'px '+y+'px'},{translate:x*.42+'px '+(y*.42+(j===0?-66:53))+'px',offset:.55},{translate:'0 0'}],{duration:390,easing:'cubic-bezier(.24,.75,.33,1)'}).onfinish=()=>el.style.zIndex=''
 })
}
function showAsk(){
 const g=S.shop,o=g.orders[0];
 dialog('ask',`<div class="row">${cameo(o.who)}<h2>关于红白两色</h2></div><p>夏姐　“这一束我想要红白两色。一共三枝。”</p>
 <div class="choices askchoices">${['您一共要几枝花？','红花、白花各要几枝？','您什么时候来取花？'].map((q,j)=>btn('confirmF:'+j,q+I('ChevronRight',21),'choice')).join('')}</div>
 <div class="note" id="questionReply" role="status"></div>`)
}
function confirmFlower(j){
 const g=S.shop;note('request',j===1?(g.asked?'guided':'practice'):'miss',g.orders[0].before,['您一共要几枝花？','红花、白花各要几枝？','您什么时候来取花？'][j],'总数已经写在小票上，还缺两种花各自的数量。','ask');g.asked=true;if(j!==1){$('#questionReply').textContent=j===0?'“一共三枝，谢谢。”　两种花各要几枝呢？':'“我下午五点来拿。”　红花和白花各要几枝呢？';return}
 g.ask=false;drawShop();dialog('reply',`<div class="row">${cameo(0)}<h2>夏姐的回复</h2></div>
 <p>“两枝红的，一枝白的，谢谢！”</p><div class="actions">${pill('close','更新订单','Check','blue')}</div>`)
}
function glossFlower(i){
 const o=S.shop.orders[i];S.shop.glossed=true;store();if(S.shop.ask&&i===0){showAsk();return}
 dialog('gloss',`<h2>${names[o.who]}的留言</h2><p class="quote-order">${o.text}</p><p>${o.gloss}</p><div class="note">枝　zhī　·　a measure word for flowers</div><div class="actions">${pill('close','返回订单','ArrowLeft','blue')}</div>`)
}
function undoFlower(){
 let g=S.shop;if(!g.edits.length)return;g.rows=g.edits.pop();g.steps=Math.max(0,g.steps-1);g.held=null;g.checked=[];
 if(g.mix){let i=g.rows.findIndex((s,k)=>s.length<g.orders[k].goal.length);if(i>=0)g.active=i}
 drawShop()
}
function deliver(){
 const g=S.shop;if(g.done)return;
 if(g.ask){showAsk();return}
 g.held=null;g.checked=g.orders.map((o,i)=>sameRow(g.rows[i],o.goal)?'ok':'err');drawShop();
 if(g.checked.includes('err')){
  g.miss++;const errIdx=firstOrderConflict(g);
  const issue=orderProblem(g,errIdx);store();message(esc(issue),3750);
  $$('.receipt.err').forEach(el=>{if(!S.lowMotion)el.animate([{translate:'-4px 0'},{translate:'6px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:290})});return
 }
 if(g.l>=4){const o=g.orders[0];note('direction',g.miss||g.tips||g.glossed?'guided':'practice',o.text,countBuds(g.rows[0]),'整桌花束都符合订单。','shop'+g.l+(g.changed?'r':''))}
 if(g.revision){
  const before=g.orders[0],after=g.revision[0];g.changed=true;g.orders=g.revision;g.revision=null;g.checked=[];g.edits=[];g.par+=flowerPlan(g.rows,g.orders.map(o=>o.goal)).length;drawShop();
  dialog('phone',`<div class="row phone-top">${cameo(before.who)}<div><b>${I('PhoneCall',20)}　${names[before.who]}来电</b><h2>“等一等，我说反了！”</h2></div></div>
  <div class="oldreq">原单　<del>${before.text}</del></div>
  <div class="newreq">新单　<b>${after.text}</b></div>
  <div class="actions">${craft('close','phone')}</div>`);
  return
 }
 locked=true;$$('.bunch').forEach(el=>{delight(el,9);el.classList.add('packing')});
 setTimeout(()=>{locked=false;if(page==='shop'&&S.shop===g)winGame('f',g)},S.lowMotion?15:520)
}
function hintFlower(){
 const g=S.shop;
 if(g.ask){showAsk();return}
 if(g.orders.every((o,i)=>sameRow(g.rows[i],o.goal))){message('花束已符合要求，可以打包了。');return}
 g.tips++;store();
 const w=g.orders.findIndex((o,i)=>!sameRow(g.rows[i],o.goal));let tip='';
 if(g.mix){
  const count=(s,c)=>s.split(c).length-1;
  const extra=Object.keys(colors).find(c=>count(g.orders[w].goal,c)<count(g.rows[w],c)),missing=Object.keys(colors).find(c=>count(g.orders[w].goal,c)>count(g.rows[w],c));
  tip=names[g.orders[w].who]+'的花束，'+(extra?'取下一枝'+colors[extra]+'花。':'再加一枝'+colors[missing]+'花。')
 }else{
   const steps=flowerPlan(g.rows,g.orders.map(o=>o.goal));const [a,b]=steps[0];
   const piece=([i,j])=>names[g.orders[i].who]+'的'+colors[g.rows[i][j]]+'花';
   tip='把'+piece(a)+'和'+piece(b)+'互换。<br>从现在起，最少还要换 '+steps.length+' 次。'
 }
 dialog('hintF',`<h2>小安的建议</h2><div class="rule">${an(1)}<div><h3>${g.orders[w].text}</h3><p>${tip}</p></div></div><div class="actions">${pill('close','继续配花','Check','blue')}</div>`)
}
function flowerAction(act,a,b){
 const g=S.shop;
 switch(act){
 case 'shopMenu':levelMenu('f');break;
 case 'resumeF':drawShop(true);break;
 case 'ribbon':if(!unlocked(+a)){message('花店累计 '+[0,3,8,15][a]+' 星可解锁「'+ribbonNames[a]+'」。');return true}S.ribbon=+a;store();levelMenu('f');break;
 case 'f':if(g&&!g.done){if(g.l===+a)drawShop(true);else restartDialog(false,false,+a)}else startShop(+a);break;
 case 'goF':startShop(+a);break;
 case 'resetF':restartDialog(false);break;
 case 'howF':shopHelp();break;
 case 'hintF':hintFlower();break;
 case 'rowF':g.active=+a;drawShop();break;
 case 'addBud':addBud(a);break;
 case 'bud':tapBud(+a,+b);break;
 case 'askF':showAsk();break;
 case 'confirmF':confirmFlower(+a);break;
 case 'gloss':glossFlower(+a);break;
 case 'undoF':undoFlower();break;
 case 'deliver':deliver();break;
 default:return false
 }
 return true
}
