'use strict';
const P=(d,c,s='',w)=>'<path d="'+d+'" fill="'+(c||'none')+'"'+(s?' stroke="'+s+'"':'')+(w?' stroke-width="'+w+'"':'')+'/>';
const disc=(x,y,r,f,s,w)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(s?' stroke="'+s+'"':'')+(w?' stroke-width="'+w+'"':'')+'/>';
const g=(transform,body,attr='')=>'<g transform="'+transform+'" '+attr+'>'+body+'</g>';
const wrap=(v,body,attr='')=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="'+v+'" '+attr+'>'+body+'</svg>';
const line=(d,s='#442634',w=2)=>P(d,'none',s,w);
const ink='#482638',paste='#fff6dc',mango='#ffd856',orange='#fa893a',flame='#d94e36',leaf='#84b869',ocean='#5486b4';
const star=(x,y,r,z='#ffd959',s=ink)=>g('translate('+x+' '+y+') scale('+(r/9)+')',P('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z',z,s,1.7));
function daisy(x,y,R,col='#fff9e8'){
 let pieces=Array.from({length:8},(_,i)=>g('rotate('+i*45+')',P('M0 1C-4-2-5-11 0-11C5-11 4-1 0 1Z',col,ink,1.15))).join('');
 return g('translate('+x+' '+y+') scale('+(R/11)+')',pieces+disc(0,0,4.5,'#ffb838',ink,1.25)+line('M-2-1L0-2','#fff7c7',1.4))
}
function crane(){
 return P('M6 28L23 15L32 42L64 8L54 37L86 26L60 57L31 61L22 26Z','#f49038')+
 P('M6 28L23 15L21 24Z','#fff2b0')+P('M23 15L36 36L31 50L21 24Z','#ffdf6a')+
 P('M28 41L64 8L48 44L35 50Z','#ffed9a')+P('M48 44L64 8L57 42Z','#fcaf40')+
 P('M10 35L45 43L86 26L59 55L31 61Z','#ffe071')+
 P('M10 35L43 49L59 55L45 43Z','#fff6be')+
 P('M45 43L86 26L59 55Z','#ffb835')+
 P('M31 61L43 49L59 55Z','#ef8031')+
 line('M54 22L40 36M29 49L33 51','#fffcec',2.2)+
 star(13,11,6)+star(74,48,5,paste)+line('M10 55L4 59M22 62L14 67','#904532',2.2)
}
function bloom(){
 return g('rotate(-11 46 42)',
  P('M40 54L21 35Q8 35 8 17Q26 16 33 31L30 7Q44 12 45 34Q62 7 78 10Q80 26 66 39Z',leaf)+
  line('M37 44L19 25M65 22L49 42','#4f663b',1.8)+
  P('M28 39C8 21 36 4 47 12C59 12 62 26 48 34Q40 42 28 39Z','#f36b6a')+
  P('M26 23C26 5 52 6 49 20L40 27Z','#ff8980')+
  P('M30 34C23 24 30 13 40 17C47 21 39 29 36 23L46 25Q53 35 30 34Z','#d34459')+
  P('M26 42Q39 35 53 20L61 29 74 23Q73 48 50 59L53 71 36 72 38 59Q15 56 8 32Z','#ffe2ad')+
  P('M11 31L40 47L67 34L47 60H38Z','#f1ad6e','none')+
  P('M12 31L40 46 31 52Q18 49 9 36Z',paste)+P('M71 25L76 34 48 55 41 46Z',paste)+
  daisy(55,28,15)+daisy(22,34,10,'#ffdc60')+
  P('M42 56Q33 45 26 52Q23 64 33 62L43 58Q58 69 60 57Q60 48 52 52Z','#6098c4')+
  P('M44 57Q48 70 61 66L57 59L52 58L49 55Z','#80b6cf')+
  disc(43,56,4.5,'#adc6dd'))+star(79,17,6)+star(16,56,5,paste)
}
function book(){
 return g('rotate(-10 46 39)',
  P('M13 19Q13 9 24 9H70Q76 9 76 16V60Q77 67 68 67H19Q13 66 13 60Z','#335784')+
  P('M17 50H73V63H21Q13 60 17 50Z','#fce9bc')+line('M35 58H71','#d5a66c',1.4)+
  P('M33 54L46 54L46 73L39 69L32 75Z','#e65f48')+
  P('M14 56V16Q15 8 23 8H69Q76 8 76 15V49Q76 54 70 54H22Q18 53 14 56Z','#6796bf')+
  P('M26 8L26 54H21Q15 54 14 57V16Q15 8 23 8Z','#4c75a4')+
  line('M18 16V47M31 12H68','#b6dceb',2.4)+
  g('rotate(8 51 32)',P('M32 16H67V48H32Z','#fff9e7')+P('M36 20H63V40H36Z','#ffc5a1','none')+
  P('M35 40L43 30 48 34 55 28 64 40Z','#668393','none')+disc(45,25,3.7,'#fff3a9','none'))+
  P('M76 30L68 30Q57 30 58 37Q58 45 66 45H77Z','#bd7247')+disc(65,37.6,3.1,'#ffe48b',ink,1.2))+
  star(12,14,7)+star(76,54,5,paste)
}
function clock(){
 return g('rotate(-12 45 36)',P('M28 12V5Q28 2 32 2H49Q54 2 54 6V12Z','#dd7151')+
 disc(41,40,30,'#ce6242')+disc(41,38,29,'#f3966c')+disc(41,38,24,paste)+
 [0,90,180,270].map(r=>g('rotate('+r+' 41 38)',line('M41 17L41 20',ink,2.6))).join('')+
 line('M41 24V39L54 42',ink,3.8)+disc(41,38,3.4,'#ffc963')+line('M19 25Q23 16 32 14','#ffe1aa',2.9))+
 P('M66 33Q80 24 85 30Q81 38 72 41Q80 39 81 43Q78 49 66 50Z',paste)+star(72,12,6)
}
function letter(){
 return g('rotate(-12 43 40)',P('M10 18H76V64H10Z','#f4bf96')+
 P('M10 18L37 40Q43 46 50 40L76 18Z','#fff9df')+
 P('M10 64L38 40Q43 35 50 40L76 64Z','#ffe3ae')+
 P('M10 18L36 40Q43 46 51 40L76 18Z',paste)+
 line('M18 23L28 32M56 36L70 24','#ed8b72',2.8)+
 disc(43,42,11,'#ce514e')+disc(43,42,8,'#eb7766',ink,1.1)+P('M37 41Q38 36 43 40Q48 36 49 41L43 47Z','#ffebbd','none')
 )+star(17,9,6)+star(78,47,6)
}
function sunflower(){
 return g('rotate(9 46 40)',P('M42 69L43 38H48L49 69Z','#75a45e')+P('M45 67Q20 68 10 48Q37 44 45 67M47 71Q48 47 74 48Q70 65 47 71Z','#9ac372')+daisy(44,30,26,'#ffe064')+disc(44,30,12,'#955035',ink,2.1)+line('M39 24L44 22M38 31L39 31M44 35L46 35','#ffbb62',2.5))+star(75,15,7)
}
const icons={echo:crane,shop:bloom,phone:bloom,album:book,time:clock,post:letter,rain:sunflower};
function icon(k){
 return wrap('0 -1 90 80','<g fill="none" stroke="'+ink+'" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">'+icons[k]()+'</g>','class="a-motif"')
}
module.exports={P,disc,g,wrap,line,ink,paste,star,daisy,icon};
