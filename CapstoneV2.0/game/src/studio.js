'use strict';
// Paint the small pieces at the size where a player actually handles them.
const daisy=(x,y,k=1,p='#fff9db')=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#502e31" stroke-width="1.9" stroke-linejoin="round">
<path d="M0 8Q16 -5 23 -2Q22 9 5 11Q-16 12 -21 -2Q-6 -4 0 8Z" fill="#70a767"/>
${seq(7).map(i=>'<ellipse cy="-10" rx="5.6" ry="8.3" transform="rotate('+i*360/7+')" fill="'+p+'"/>').join('')}<circle r="7" fill="#ffb42d"/></g>`;
function badgeArt(k){
 const content={
  flower:'<path d="M3 36Q14 19 29 35Q37 4 52 4Q51 37 23 40Z" fill="#7ab27e"/>'+daisy(22,20,.93,'#ff937d')+daisy(41,32,.74),
  river:'<path fill="#fed15a" d="M2 18L22 24L21 15L35 26L55 4L44 37L28 40Z"/><path fill="#fff2bb" d="M14 29L35 26L55 4L30 35Z"/><path d="M9 42 Q13 40 26 42M36 43L48 41" fill="none"/>',
  photo:'<rect x="7" y="13" width="46" height="31" rx="6" fill="#7288b1"/><path d="M7 23V16Q7 13 12 13L21 13L23 8H36L38 13H48Q53 13 53 16V23Z" fill="#fff2c4"/><circle cx="30" cy="29" r="12" fill="#fff1c9"/><circle cx="30" cy="29" r="8" fill="#434064"/><circle cx="27" cy="27" r="3" stroke="none" fill="#c0eff2"/>',
  stop:'<rect x="8" y="7" width="44" height="33" rx="7" fill="#6ab5be"/><rect x="12" y="12" width="36" height="16" rx="3" fill="#e3fbf8"/><path d="M30 12V28M16 40V44M44 40V44" stroke-width="4"/><circle cx="16" cy="34" r="2.5" fill="#ffc847"/><circle cx="44" cy="34" r="2.5" fill="#ffc847"/>',
  book:'<path d="M9 6L43 3Q49 3 49 10L52 43L14 46Q9 45 9 40L5 13Q5 7 9 6Z" fill="#fff1ca"/><path d="M11 11L46 8V41L12 45Z" fill="#7c9dd3"/><path d="M13 8L15 43" fill="none"/><path fill="#ec7753" d="M33 6V22L38 17L42 20V5Z"/><path fill="#fff2c1" d="M20 25L31 27L40 22L35 33L29 34Z"/>'
 };
 return `<svg aria-hidden="true" class="keepsake" viewBox="0 0 58 49" stroke="#4c3037" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${content[k]||content.photo}</svg>`
}
function stoneSkin(i){
 const rc=['#a2d594','#75c4aa','#e9a2bd','#82bda8','#86c0a0','#eab37a'][i%6];
 return `<i class="slab" aria-hidden="true"><svg viewBox="0 0 212 154" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <ellipse cx="106" cy="100" rx="99" ry="41" fill="#112d594d"/>
 <path d="M8 79Q8 60 25 49Q41 35 72 33L135 28Q164 26 188 49Q207 65 204 91Q200 125 141 133Q81 140 35 123Q9 114 8 79Z" fill="#849db3" stroke="#262444" stroke-width="4"/>
 <path d="M26 109Q75 127 102 124L133 120L142 119L136 131Q88 138 38 122Z" fill="#a9c0cf"/>
 <path d="M14 79Q14 60 28 50Q46 31 82 31L133 26Q160 25 177 38L194 53Q209 75 195 94Q185 109 129 116Q62 121 29 103Q12 94 14 79Z" class="flatstone" fill="#fdf5df" stroke="#474460" stroke-width="3.3"/>
 <path d="M23 80Q29 57 58 50L94 43" stroke="white" stroke-width="5"/><path d="M34 49L47 53L43 59M185 99L173 98L167 106M146 108L152 107" stroke="#b7b1b7" stroke-width="3"/>
 <g transform="${i%2?'translate(48 39) scale(-1 1)':'translate(163 37)'}"><path d="M-7 4Q-22 0 -24 -13Q-11 -14 -4 -5Q-1 -26 14 -23Q17 -10 9 -4Q24 -9 33 -2Q26 13 4 7Z" fill="${rc}" stroke="#323751" stroke-width="2.6"/>
 <path d="M7 2L21 1M0 -2L8 -14" stroke="#426b68" stroke-width="2"/>${i%3===0?daisy(2,0,.7):''}</g></svg></i>`
}
// Operational help is free. A hint that spends the 'independent' star is a separate choice.
function partner(action,alert=false){
 return btn('talkAn:'+action,an(alert?1:2),'partner'+(alert?' eager':''),'向小安求助','aria-haspopup="dialog"')
}
function visitAn(action){
 if(action==='hintF'&&S.shop.ask)return showAsk();
 if(action==='hintF'&&S.shop.orders.every((o,i)=>sameRow(S.shop.rows[i],o.goal)))return hintFlower();
 const paid=['hintE','hintF'].includes(action);
 dialog('friend',`<div class="row pal">${an(0)}<div><h2>小安</h2><p>${paid?'想听解题线索吗？看过线索，这关就拿不到独立完成的那颗星啦。':'卡在哪里了？'}</p></div></div>
 <div class="actions">${pill('taskFromAn','怎么玩','CircleHelp')+pill(action,page==='camera'?'构图提示':'给我线索','Lightbulb','blue')}</div>`,'little')
}
function marksText(type){
 return `<h3>星星怎么拿？</h3><div class="star-key">${['完成本关',type==='e'?'用最少步数到岸，退回也算一步':'用最少步数完成全部订单','没有出错，也没有用解题线索'].map(t=>'<div>'+I('Star',22)+t+'</div>').join('')}</div>`
}
function marksInfo(){
 const e=page==='echo',g=e?S.echo:S.shop;
 dialog('markInfo',`<h2>${(e?ECHO:F_LEVELS)[g.l][0]}</h2>
 <div class="resultstats"><div><b>${g.steps} / ${g.par}</b>步数 / 最少</div><div><b>${g.miss}</b>${e?'走错':'退单'}</div><div><b>${g.tips}</b>解题线索</div></div>
 ${e?riverLesson(g):''}${marksText(e?'e':'f')}
 <div class="actions">${pill('close','返回','ArrowLeft','blue')}</div>`,'wide score-detail')
}
function showAward(type,g,celebrate=false){
 const e=type==='e',special=e&&g.l===4,kind=e?'echoMenu':'shopMenu',key=e?'e:':'f:';
 if(e)settledRiver(g,special&&celebrate);
 let title=special?'殊途同归':e?'靠岸！':'送达！';
 const advance=g.l===8?kind:key+(g.l+1);
 const trophy=e?icon('echoReview','Mic','读音回顾与跟读','prize-tool'):icon('memories','BookHeart','纪念册','prize-tool');
 dialog('win',`<div class="award-side">${trophy}${icon('markInfo','CircleHelp','本局记录与星星规则','prize-tool')}</div>
 <div class="result-an">${an(3)}</div>
 <div class="result-stars">${btn('markInfo',stars(g.stars),'silver-star','本局 '+g.stars+' 颗星，查看详情')}</div>
 <h2>${title}</h2>
 <div class="award-actions">${icon(kind,'LayoutGrid','关卡选择','prize-other')+icon(key+g.l,'RotateCcw','再玩一次','prize-other')+(g.l===8?pill('arc:'+type,e?'回声接力':'限时接单','Play','blue'):pill(advance,'下一关','ArrowRight','blue'))}</div>`,'result award '+(e?'harbor':'floral')+(special&&celebrate?' reunion':''),false);
 if(celebrate)delight($('.result-stars'),22)
}
function returnToOwner(){
 if(overlay==='print'){closePrint();return true}
 if(overlay==='challenge'&&['shop','echo'].includes(page)){
  const e=page==='echo';showAward(e?'e':'f',e?S.echo:S.shop);return true
 }
 if(overlay==='memories'&&page==='shop'&&S.shop?.done){showAward('f',S.shop);return true}
 if(overlay==='markInfo'){const e=page==='echo';showAward(e?'e':'f',e?S.echo:S.shop);return true}
 if(overlay==='lexicon'){closeDialog();return true}
 return false
}
function studioAction(act,a,b,el){
 if(act==='talkAn')visitAn(a);
 else if(act==='taskFromAn'){closeDialog();showTaskInfo()}
 else if(act==='markInfo')marksInfo();
 else if(act==='printAt')viewPrint(+a);
 else if(act==='flipPrint')flipPrint();
 else if(act==='turnPrint')turnPrint(+a);
 else if(act==='lexicon')showWord();
 else if(act==='centerCam'&&overlay==='friend'){closeDialog();return false}
 else if(['hintE','hintF','hintTime','photoHelp'].includes(act)&&overlay==='friend'){if(act==='hintE')scene.classList.add('using-keys');closeDialog();return false}
 else return false;
 return true
}
