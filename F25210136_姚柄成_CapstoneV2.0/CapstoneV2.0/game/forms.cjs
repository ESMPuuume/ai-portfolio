'use strict';
const {P,disc,g,wrap,line,ink,paste,star,daisy,icon}=require('./motifs.cjs');
const names={echo:'起飞',shop:'打包送出',phone:'继续配花',rain:'今年也得拍！',time:'确认时间',album:'收好相册',post:'装进信封'};
const swatches={
 // top, rim, highlight, print, trim
 echo: ['#ffcf5a','#d17837','#fff3b5','#4c2b31','#95432a'],
 shop: ['#ffa995','#d76252','#ffe2bf','#582439','#a83449'],
 phone:['#ffb09e','#d46054','#ffe8be','#582439','#a4344b'],
 album:['#abd8f1','#6382b8','#edfaff','#233556','#2b537f'],
 time: ['#afdacf','#518e8c','#edfff2','#243945','#305e66'],
 post: ['#ffe3a9','#dc8e5a','#fff6dc','#672939','#a23449'],
 rain: ['#ffda76','#e19246','#fff3ba','#522739','#934427']
};
const curves={
 echo:'M34 8L208 6Q215 6 219 12L239 30Q243 35 239 40L221 59Q218 63 212 63L33 65Q24 63 22 53L19 23Q19 10 34 8Z',
 shop:'M22 7Q126 14 215 5Q223 4 225 11L238 55Q240 62 231 62Q127 63 24 65Q16 65 15 58L12 18Q11 6 22 7Z',
 album:'M22 8Q22 5 35 5H221L238 20V50L226 64H36Q19 64 19 54Z',
 time:'M23 7H218Q239 7 239 31V41Q239 63 218 63H23Q6 61 6 35Q6 9 23 7Z',
 post:'M20 8L226 5L237 16V55L227 65L16 65L7 56V18Z',
 rain:'M18 8H216Q239 9 239 32V40Q239 63 216 63H59L43 74L44 63H20Q7 62 7 48V23Q8 9 18 8Z'
};
function emblemBase(k){
 const [face,rim,shine,,tone]=swatches[k],kind=k==='phone'?'shop':k,d=curves[kind];
 let extra='';
 if(kind==='echo'){
  extra=P('M219 13L235 32L195 57L220 40Z','#f5a742','none')+P('M235 32L218 37L196 56Z','#ffed93','none')+line('M217 17L232 33L217 50',tone,1.5)+line('M210 21L223 34L211 45',tone,1.45)+star(192,23,6,'#fff8dc',tone);
 }else if(kind==='shop'){
  extra=line('M34 13Q139 19 216 11L231 55Q131 56 24 59','#a73e41',1.25)+
  g('translate(0 0)',line('M81 18Q140 21 214 15L224 50 80 55',paste,1.6),'stroke-dasharray="3 4"')+
  P('M208 34Q202 24 196 24Q195 33 208 34Q218 28 217 22Q208 25 208 34Z','#a7444a','none')+
  daisy(209,39,8,paste);
 }else if(kind==='album'){
  extra=g('translate(0 0)',line('M47 11H218L232 23V48L223 58H45',tone,1.6),'stroke-dasharray="4 4"')+
  line('M197 10V59M202 11V59','#5282ad',1.6)+disc(217,35,10.6,ink,'none')+disc(217,34,8.3,'#f1b362','none')+
  disc(217,34,5.2,'#ffdc91','#a66a39',1.15)+disc(215,32,2,'#fffae1','none')
 }else if(kind==='time'){
  extra=Array.from({length:7},(_,i)=>line('M'+(193+i*4)+' 17v'+(i%3?4:7),tone,1.5)).join('')+disc(215,39,7,'#f8f5da',tone,1.7)+line('M212 42L218 36',tone,2)
 }else if(kind==='post'){
  extra=g('',Array.from({length:6},(_,i)=>{let x=74+i*24;return P('M'+x+' 13l4 -5h10l-4 5Z M'+x+' 62l4 -5h10l-4 5Z',i%2?'#507295':'#ca4647','none')}).join(''))+
  g('translate(212 35) rotate(14)',P('M0 7C-15-3-6-11 0-5C8-12 14-2 0 7','#ca4c53',tone,1.3));
 }else{
  extra=star(217,33,8,paste,tone)+star(209,45,4,paste,tone)
 }
 return wrap('0 -1 246 80',g('translate(0 0)',g('translate(0 5)',P(d,rim))+P(d,face)+
 line('M44 12Q112 15 205 10',shine,3)+line('M46 58Q116 60 203 57',rim,1.6)+extra,
 'stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8"'),'class="a-base" preserveAspectRatio="none"');
}
function sign(k){
 const paper=k==='album'?'M10 15L36 20V57L10 50ZM36 20L62 15V50L36 57ZM17 24L29 26M17 32L29 34M54 25L44 27M54 33L44 35':
 k==='echo'?'M6 32L28 37L17 28L11 26L22 22L33 33L54 10L45 35L67 27L48 50L24 56L6 32ZM6 32L38 43L67 27M24 56L38 43L48 50M33 33L30 40':
 k==='time'?'M36 16A21 21 0 1 0 36.1 16M36 21V37L49 41M29 8H43M36 9V16':
 k==='post'?'M9 18H63V54H9ZM9 18L36 38L63 18M9 54L28 32M63 54L44 32':
 k==='rain'?'M36 14A22 22 0 1 0 36.2 14M23 31L29 29M43 29L49 31M26 41Q36 54 46 41':
 'M36 33C4 38 12 13 26 24C18 7 54 7 45 24C61 10 65 39 39 34L36 58M36 53Q15 52 13 40Q34 40 36 53ZM36 53Q60 52 60 40Q39 40 36 53ZM36 26A5 5 0 1 0 36.1 26';
 return wrap('0 0 72 72',line(paper,'currentColor',3.4),'class="b-emblem" stroke-linejoin="round" stroke-linecap="round"')
}
function ticket(k){
 const shade=swatches[k][4];
 const form='M4 12Q12 12 12 4H188Q195 14 202 4H229Q229 13 238 13V28Q229 35 238 42V56Q229 56 229 65H202Q195 55 188 65H12Q12 57 4 57V42Q14 35 4 28Z';
 let mark=g('',P(form,'#ffeed0',ink,2.45)+P('M200 9H224Q226 15 233 17V25Q224 34 233 44V53Q227 53 225 60H203L200 57Z',shade,'none')+
 line('M186 10H16Q16 16 10 16V26Q18 35 10 44V53Q16 53 16 59H186',shade,1.35)+
 g('',line('M195 10V59',ink,1.6),'stroke-dasharray="3 3"')+
 line('M19 35H21M64 14V55M68 14V55',shade,1.4)+
 line('M211 26L220 35L211 44',paste,3.8)+
 (k==='rain'?'':P('M75 32L78 35L75 38L72 35Z M181 32L184 35L181 38L178 35Z',shade,'none')),
 'stroke-linejoin="round" stroke-linecap="round"');
 return wrap('0 0 243 70',mark,'class="b-ticket" preserveAspectRatio="none"')
}
function action(k,mode){
 const a=mode==='a',label=names[k];
 return '<button type="button" class="qc-key '+(a?'qc-prop':'qc-stub')+' qk-'+k+'" aria-label="'+label+'" style="--qc-ink:'+swatches[k][3]+';--qc-trim:'+swatches[k][4]+'"><span class="qc-shell">'+(a?emblemBase(k)+icon(k):ticket(k)+sign(k))+'<span class="qc-type">'+label+'</span></span></button>'
}
module.exports={action,sign,emblemBase,names};
