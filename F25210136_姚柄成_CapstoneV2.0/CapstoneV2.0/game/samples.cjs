'use strict';
const {P,disc,line,g,wrap,star,ink,paste}=require('./motifs.cjs'),{action,names}=require('./forms.cjs');
const fs=require('fs');
function talk(m,i){
 const A=m==='a';
 const label=['我去找她拿吧。','我给她带去吧。'][i],base=A?'M20 4Q45 3 235 3Q255 3 255 19V39Q255 52 240 52H75L57 62L57 52H19Q5 52 5 39V20Q5 4 20 4Z':'M3 11L16 3H243L257 11V47L244 55H16L3 47Z';
 const neutral=A?disc(29,28,4,'#f4c76c','#774743',1.6):P('M22 29L29 22L36 29L29 36Z','#fff0d6','#9a5a4e',1.6);
 const ring=A?line('M39 9H217M235 47H203','#fffdf5',2.6):line('M10 19V14L20 8H239L250 14V20M10 39V45L19 50H238L250 45V39','#b87559',1.35);
 const art=g('translate(0 3)',P(base,'#c89261',ink,1.85))+P(base,A?'#ffe9b3':'#fff2d6','#5a3439',2.15)+ring+
   g('',neutral,'class="rest"')+g('',P('M18 16L36 28L18 39L22 28Z','#e56943',ink,1.9)+line('M10 21L13 23M10 36L14 34','#ba4e32',1.65),'class="tip"');
 return '<button type="button" class="qc-choice qc-choice-'+m+'"><span>'+wrap('0 0 260 '+(A?66:60),art,'preserveAspectRatio="none" stroke-linejoin="round"')+'<span class="qc-answer">'+label+'</span></span></button>'
}
function nudge(m,i){
 const a=m==='a';
 const d=a?'M19 4H80Q96 4 96 18V30Q96 44 80 44H19Q3 44 3 31V18Q3 4 19 4Z':'M4 10L11 3H89L96 10V40L89 46H11L4 40Z';
 const shape=g('translate(0 3)',P(d,a?'#b58656':'#b48364',ink,2))+P(d,'#ffefc9',ink,2.4)+line('M17 9H82','#fffcf4',2);
 return '<button type="button" class="qc-nudge" aria-label="'+(i?'推后五分钟':'提前五分钟')+'"><span>'+wrap('0 0 100 51',shape,'style="z-index:-1" preserveAspectRatio="none"')+(i?'＋':'−')+'5 分</span></button>'
}
function postal(m,i){
 let text=['一路平安','下次见面','想家的时候'][i];
 let frame=P('M4 7Q95 3 394 7L407 19V61Q276 68 3 64Z','#ffdfa0','#814437',2.5)+
   line('M8 12Q192 7 388 12M9 59Q166 61 397 56','#d19144',1.6);
 let scribble=m==='a'?P('M8 16Q177 5 382 10L378 15L407 14L404 59Q126 57 3 63L13 56L3 54Z','#ffd1669a','none')+line('M22 58Q154 53 218 57','#c36d43',2):frame;
 const pen=disc(367,35,17,'#a83c3b','#67202c',2)+disc(367,35,12.5,'#d34d49','#ffdf97',1.6)+
 P('M367 29C357 23 354 33 367 42C379 32 377 23 367 29Z','#fff0c0','none');
 const sig=m==='a'?g('translate(0 1)',pen):g('translate(367 35) rotate(-8)',P('M-25-16H25V14H-25Z','none','#9f3839',2.3)+P('M-23-14L0 3L24-14 M-23 13L-6-1 M23 13L6-1','none','#9f3839',2.3));
 return '<button type="button" data-on="'+(i===2?'1':'0')+'" class="qc-post" aria-pressed="'+(i===2)+'"><span>'+wrap('0 0 414 70',g('',scribble+sig,'class="sel"')+g('',disc(367,35,10,'none','#844b39',1.9),'class="idle"'),'preserveAspectRatio="none"')+'<i>0'+(i+1)+'</i>'+text+'</span></button>'
}
const zones={
 echo:['回声小径','第五关 · 殊途同归',[1075,643,269,89],[1082,651,255,76]],
 shop:['街角花店','第七关 · 临时来电',[590,704,260,87],[590,714,260,74]],
 phone:['花店来电','夏姐的电话',[791,497,208,68],[786,498,212,62]],
 rain:['花店旧照','夏姐 · 年年都拍吗',[1064,626,280,79],[1046,627,293,78]],
 book:['书店对白','林舟 · 借与还',[753,631,282,71],[708,632,305,64]],
 time:['晴川街车站','阿宁的留言',[934,536,237,76],[932,539,241,71]],
 album:['蓝相册','夏姐的回忆',[1025,640,261,86],[1012,645,262,77]],
 post:['送别卡','想家的时候',[1003,601,230,75],[1000,603,231,67]]
};
function controls(scene,mode){
 const [x,y,w,h]=zones[scene][mode==='a'?2:3];
 if(scene==='book'){
   return [0,1].map(i=>[x+(mode==='a'?i*299:i*322),y,w,h,talk(mode,i)])
 }
 let output=[[x,y,w,h,action(scene,mode)]];
 if(scene==='time')for(let j=0;j<2;j++)output.push([854+298*j,462,99,50,nudge(mode,j)]);
 if(scene==='post')for(let j=0;j<3;j++)output.push([181,319+j*76,406,71,postal(mode,j)]);
 return output
}
function at(k,m){
 const variable=k==='time'?'<output id="readout" class="zc-time">17:30</output>':k==='book'?'<div id="speech" class="zc-speech" aria-live="polite">这本相册是阿宁借给我的，我还没还呢。你一会儿能见到她吧？</div>':'';
 return variable+controls(k,m).map(([x,y,w,h,inner])=>'<div class="spot" style="left:'+x/14.4+'%;top:'+y/8.1+'%;width:'+w/14.4+'%;height:'+h/8.1+'%">'+inner+'</div>').join('')
}
const common=fs.readFileSync('button.css','utf8')+'\n.shot{container-type:inline-size}.zc-time,.zc-speech{position:absolute;display:flex;align-items:center;font-family:"Segoe UI","Microsoft YaHei UI","Microsoft YaHei",sans-serif}.zc-speech{top:69.63%;left:38.89%;width:54.24%;height:5.555%;color:#49323b;font-size:1.80556cqw;font-weight:500;line-height:1.72;white-space:nowrap}.zc-time{top:56.42%;left:68.055%;width:10.07%;height:7.28%;justify-content:center;font-size:3.125cqw;letter-spacing:.2083cqw;font-weight:650;color:#345145}.spot{position:absolute;z-index:2}.spot>button{width:100%;height:100%;}';
module.exports={at,controls,common,zones,talk,action};
