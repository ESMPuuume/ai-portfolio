/* Find a real, attested syllable before choosing a partner. The student sees the textbook
   spelling. Fronted ü after j/q/x and syllables beginning with y/w are indexed by sound. */
(function(r,f){
 if(typeof module==='object'&&module.exports)module.exports=f(require('../vendor/pinyin-pro.min.js'));
 else r.ZyPron=f(r.pinyinPro)
})(globalThis,function(py){
'use strict';
const rows={
 i:['b p m f','d t n l','g k h','j q x','zh ch sh r','z c s','y w'],
 f:['a o e i u ü','ai ei ao ou','ia ie ua uo üe','iao iu uai ui','an en in un ün','ian uan üan','ang eng ing ong','iang uang ueng iong','er'],
 w:['zhi chi shi ri','zi ci si','yi wu yu','ye yue yuan','yin yun ying'],
 t:['1 2 3 4 0','nihao yiben buqu','ê -r']
};
const samples={
 i:'ba1 pa1 ma1 fa1 da4 ta1 ni3 li3 ge1 kou3 he1 ji1 qi1 xi1 zhi1 chi1 shan1 ri4 zi4 ci2 san1 yi1 wu3',
 f:'a1 o4 e2 yi1 wu3 yu2 ai4 bei1 bao1 ou3 jia1 xie3 gua1 guo2 yue4 xiao3 liu4 kuai4 shui3 an1 men2 yin1 chun1 yun2 tian1 wan3 yuan2 ang2 leng3 ying1 dong1 jiang1 huang2 weng1 xiong2 er2',
 w:'zhi1 chi1 shi2 ri4 zi4 ci2 si4 yi1 wu3 yu2 ye3 yue4 yuan2 yin1 yun2 ying1',
 t:'ma1 ma2 ma3 ma4 phrasemama phrasenihao phraseyiben phrasebuqu yue4 phrasehuar'
};
const all=Object.entries(rows).flatMap(([g,ar])=>ar.join(' ').split(' ').map((s,i)=>[g,s,samples[g].split(' ')[i]]));
const easy={iou:'iu',uei:'ui',uen:'un',v:'ü',ve:'üe',vn:'ün',van:'üan','erhua':'-r','儿化':'-r','轻声':'0','一声':'1','二声':'2','三声':'3','四声':'4'};
const recog=rows.w.join(' ').split(' ');
const normalized=s=>s.toLowerCase().normalize('NFC').replace(/u:|v/g,'ü').replace(/^([jqxy])ü/,'$1u');
function bits(word){
 const base=word.slice(0,-1),tone=word.slice(-1),initial=base.match(/^(?:[zcs]h|[bpmfdtnlgkhjqxrzcs])/u)?.[0]||'';
 let r=base.slice(initial.length).replace('v','ü');
 if(/^[jqx]$/.test(initial))r=r.replace(/^u/,'ü');
 if(!initial){
  r=({yi:'i',ya:'ia',ye:'ie',yao:'iao',you:'iu',yan:'ian',yin:'in',yang:'iang',ying:'ing',yong:'iong',wu:'u',wa:'ua',wo:'uo',wai:'uai',wei:'ui',wan:'uan',wen:'un',wang:'uang',weng:'ueng',yu:'ü',yue:'üe',yuan:'üan',yun:'ün'})[base]||r
 }
 // The i of zhi/chi/... is spelt the same, but must not be paired as the vowel in mi.
 if(/^(?:zh|ch|sh|r|z|c|s)i$/.test(base))r=base.length===3||initial==='r'?'iʳ':'iᶻ';
 return [initial,r,tone]
}
const delta=(a,b)=>{const x=bits(a),y=bits(b);return [0,1,2].filter(i=>x[i]!==y[i])};
const near=[['b','p'],['d','t'],['g','k'],['j','q'],['q','x'],['z','zh'],['c','ch'],['s','sh'],['n','l'],['f','h'],['l','r'],['an','ang'],['en','eng'],['in','ing'],['ian','iang'],['uan','uang'],['ei','ui'],['ao','ou'],['ie','üe'],['u','ü']];
function index(bank){
 const available=k=>Object.hasOwn(bank,k);
 const byFull={},byPlain={},byTone={};
 for(const [id,[p]] of Object.entries(bank)){
  byFull[p]=id;(byPlain[id.slice(0,-1)]??=[]).push(id);
  byTone[id]=p
 }
 function family(g,t){
  const row=all.find(a=>a[0]===g&&a[1]===t);if(!row)return [];
  const fav=row[2],ids=Object.keys(bank).filter(id=>{
   if(g==='i')return t==='y'||t==='w'?id.startsWith(t):bits(id)[0]===t;
   if(g==='f')return bits(id)[1]===t;
   if(g==='w')return id.slice(0,-1)===t;
   return false
  });
  return [...new Set([fav,...ids])].filter(k=>available(k)||k.startsWith('phrase'))
 }
 function find(txt){
  const orig=String(txt||'').trim().slice(0,18);
  let query=normalized(orig).replace(/\s/g,'');
  if(Object.hasOwn(easy,query))query=easy[query];
  const row=all.find(([g,w])=>w===query);
  if(row)return {title:orig,key:row[0],item:query,ids:family(row[0],query)};
  const weak={'吗':'qma','了':'mole','呢':'endNe','的':'benm','么':'endMe','妈妈':'mama','什么':'whatis','花儿':'huar','着':'watch','吧':'lets','ma5':'qma','ma0':'qma','le5':'mole','le0':'mole','ne5':'endNe','ne0':'endNe','de5':'benm','de0':'benm','me5':'endMe','me0':'endMe','ba5':'lets','ba0':'lets'};
  if(Object.hasOwn(weak,query)){
   const ids=['phrase'+weak[query]];
   if(query==='了')ids.push('liao3');if(query==='着')ids.push('zhao2','zhuo2');
   if(query==='的')ids.push('di2','di4');if(query==='吗')ids.push('ma2');
   return {title:orig,han:orig,ids:ids.filter(x=>x.startsWith('phrase')||available(x))}
  }
  if(/^[\u3400-\u9fff]$/u.test(query)){
   const ids=py.polyphonic(query,{type:'array',toneType:'num'})[0].map(a=>a.replace('ü','v'));
   const pref=Object.hasOwn(homographs,orig)?Object.keys(homographs[orig]):ids;
   const items=[...new Set(pref)].filter(available);
   if(orig==='得')items.unshift('phraseruns');
   return {title:orig,han:orig,ids:items}
  }
  if(/^[\u3400-\u9fff]{2,8}$/u.test(query)){
   const sounds=py.pinyin(query,{type:'array',toneType:'num',toneSandhi:false}).map(k=>k.replace('ü','v'));
   return {title:orig,word:sounds,ids:[...new Set(sounds.filter(available))]}
  }
  query=query.replace('ü','v');
  let id=available(query)?query:byFull[normalized(query)];
  if(id)return {title:orig,ids:[id]};
  return {title:orig,ids:Object.hasOwn(byPlain,query)?byPlain[query]:[]}
 }
 function contrasts(id){
  if(!available(id))return [];
  const here=bits(id),pair=Object.keys(bank).filter(j=>j!==id&&delta(id,j).length===1).map(j=>[j,delta(id,j)[0],bits(j)]);
  const out=[];
  for(let n=0;n<3;n++){
   const list=pair.filter(a=>a[1]===n);
   if(n===2){out.push(...list.map(a=>a[0]));continue}
   for(const [a,b] of near){
    if(here[n]!==a&&here[n]!==b)continue;
    const mate=list.find(t=>t[2][n]===(here[n]===a?b:a));if(mate)out.push(mate[0])
   }
  }
  return [...new Set(out)]
 }
 return {family,find,contrasts}
}
const homographs={
 '行':{xing2:'行人',hang2:'银行'},'还':{hai2:'还没',huan2:'还书'},'长':{chang2:'长短',zhang3:'长大'},
 '重':{zhong4:'重量',chong2:'重新'},'乐':{le4:'快乐',yue4:'音乐'},'觉':{jue2:'觉得',jiao4:'睡觉'},
 '好':{hao3:'你好',hao4:'爱好'},'教':{jiao1:'教中文',jiao4:'教师'},'中':{zhong1:'中国',zhong4:'中奖'},
 '会':{hui4:'开会',kuai4:'会计'},'少':{shao3:'多少',shao4:'少年'},'为':{wei2:'成为',wei4:'为了'},
 '看':{kan4:'看书',kan1:'看门'},'调':{tiao2:'调整',diao4:'声调'},'种':{zhong3:'种子',zhong4:'种花'},
 '发':{fa1:'出发',fa4:'头发'},'都':{dou1:'都是',du1:'首都'},'得':{de2:'得到',dei3:'得走了'},
 '给':{gei3:'给我',ji3:'补给'},'女':{nv3:'女生'},'绿':{lv4:'绿色'},'琢':{zhuo2:'雕琢',zuo2:'琢磨办法'},
 '读':{du2:'读书'},'大':{da4:'大小'},'说':{shuo1:'说话'},'一':{yi1:'第一'},'不':{bu4:'不好'}
};
return {index,rows,all,bits,delta,homographs,recog};
});
