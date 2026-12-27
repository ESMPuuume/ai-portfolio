'use strict';
// Rules shared by the playable build and the offline solver checks.
const rand=n=>Math.floor(Math.random()*n), pick=a=>a[rand(a.length)];
function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const seq=n=>Array.from({length:n},(_,i)=>i);
const syls={
 ba1:'八',ba2:'拔',ba3:'把',ba4:'爸',bai2:'白',bai3:'百',bai4:'败',ban1:'班',ban4:'半',bang1:'帮',bang4:'棒',
 jin1:'金',jin4:'近',jing1:'京',jing4:'静',mai2:'埋',mai3:'买',mai4:'卖',
 pai2:'排',pai4:'派',pan4:'盼',pang4:'胖',qin2:'琴',qing1:'轻',qing4:'庆',
 sa1:'撒',sa3:'洒',sa4:'萨',san1:'三',san3:'伞',sang1:'桑',sang3:'嗓',sang4:'丧',sha1:'沙',sha3:'傻',sha4:'厦',
 shan1:'山',shan3:'闪',shan4:'扇',shang1:'商',shang4:'上',shi2:'十',si4:'四'
};
const splitSound=a=>a.match(/^(sh|[sbpjqm])([a-z]+)([1-4])$/).slice(1);
const toneName=['一声','二声','三声','四声'];
const marks={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù'};
function py(a){
 const [initial,rime,t]=splitSound(a), letter=rime.match(/[aoe]/)?.[0]||rime.match(/[iu](?!.*[iu])/)?.[0];
 return initial+rime.replace(letter,marks[letter][+t-1])
}
function changes(a,b){const A=splitSound(a),B=splitSound(b);return [0,1,2].filter(i=>A[i]!==B[i])}
const axes=['声母','韵母','声调'],axisTip=['声母是开头的辅音，例如 s 和 sh。','韵母是声母后面的部分，例如 an 和 ang。','声调是声音的高低变化，例如 mā 和 mà。'];
function describe(a,b,which=changes(a,b)){
 const A=splitSound(a),B=splitSound(b);
 return which.map(i=>axes[i]+' '+(i===2?toneName[+A[i]-1]:A[i])+' → '+(i===2?toneName[+B[i]-1]:B[i])).join('，')
}
const ECHO=[
 ['柳岸初声','声母',3,'声母 · s / sh，b / p'],
 ['水巷余韵','韵母',4,'韵母 · an / ang'],
 ['潮起潮落','声调',4,'声调 · 高低变化'],
 ['移步换音','混合',5,'声母、韵母、声调'],
 ['殊途同归','寻路',0,'两条路，同一个终点'],
 ['曲水回环','岔路',0,'岔路与回头路'],
 ['一盏河灯','花灯',0,'一盏灯，一个终点'],
 ['双灯相会','双灯',0,'两盏灯，先后自选'],
 ['星河夜航','夜航',0,'双灯 · 随机航线']
];
// [source, destination, decoys which change the wrong sound component]
const PAIRS=[
 ['san1 shan1 sang1 san3','ban4 pan4 bang4 ban1','bai4 pai4 bai3 ba4','bai3 mai3 bai4 ba3','sang1 shang1 san1 sang3','pai4 bai4 pai2 pan4','pan4 ban4 pai4 pang4','jing4 qing4 jing1 jin4','sha1 sa1 shan1 sha3'],
 ['shan1 shang1 san1 shan3','ban1 bang1 ban4 pan4','san1 sang1 shan1 san3','shan4 shang4 shan3 ban4','san3 sang3 san1 shan3','pan4 pang4 ban4 shan4','bang1 ban1 bang4 pang4','bang4 ban4 pang4 bang1','sha1 shan1 sa1 sha3'],
 ['mai3 mai4 bai3 sha3','ba1 ba4 sa1 ban1','san1 san3 shan1 sang1','shan1 shan4 san1 shang1','jing1 jing4 qing1 shan1','bang4 bang1 ban4 pang4','bai2 bai4 mai2 ba2','san3 san1 shan3 sang3','pai2 pai4 bai2 mai2']
];
const echoTarget=axis=>Number.isInteger(axis)?'选择'+axes[axis]+'不同的音':'选择只差一处的音';
function echoRound(l){
 const cnt=ECHO[l][2], bag=PAIRS.map(x=>shuffled(x));
 const types=l===3?shuffled([0,1,2,rand(3),rand(3)]):seq(cnt).map(()=>l);
 return types.map((d,k)=>{
  const [start,answer,...rest]=bag[d].pop().split(' ');
  const no=shuffled(rest.filter(a=>{let ix=changes(start,a);return !ix.includes(d)}));
  return {d,start,options:shuffled([answer,...no.slice(0,(l===0||l===1&&k<1)?1:2)])}
 })
}
// A breadth-first search on the position AND the lamps already collected. Re-entry is legal.
function echoPlan(q,pos=q.start,lit=[]){
 const {nodes,goal,lights}=q;
 const all=(1<<lights.length)-1;
 const add=(a,mask)=>{let i=lights.indexOf(a);return i<0?mask:mask|(1<<i)};
 const init=lit.reduce((m,v)=>add(v,m),0);
 const queue=[[pos,init,[]]],seen=new Set([pos+'/'+init]);
 for(let i=0;i<queue.length;i++){
  const [at,m,path]=queue[i];if(at===goal&&m===all)return path;
  for(let to of nodes){
   if(changes(at,to).length!==1)continue;
   const mask=add(to,m),code=to+'/'+mask;
   if(seen.has(code)||to===goal&&mask!==all)continue;
   seen.add(code);queue.push([to,mask,path.concat(to)])
  }
 }
 return null
}
const routes=[
 ['san1 shan1 sang1 shang1 shang4',''],
 ['ban1 bang1 ban4 ba1 pan4 ba2 pang4',''],
 ['bai2 bai4 pai4 pai2 mai2 bai3 mai3','pai4'],
 ['san1 shan1 sang1 shang1 sang3 san3 shan3 shang4','sang3 shan3']
];
const nets=[
 'san1 shan1 sang1 shang1 sang3 san3 shan3 shan4 shang4 sang4',
 'ba1 ba4 ban1 ban4 bang1 bang4 pan4 pang4 pai4 bai4',
 'ba1 ba2 ba3 ba4 bai2 bai3 bai4 mai2 mai3 mai4',
 'mai2 mai4 mai3 bai2 bai3 bai4 pai2 pai4 pan4 pang4',
 'sa1 sa3 sha1 sha3 shan1 shan3 san1 san3 sa4 sha4'
];
function echoCourse(l){
 if(l<4)return {rounds:echoRound(l)};
 let nodes,lights,q;
 for(let i=0;i<100;i++){
  if(l<8){let [a,b]=routes[l-4];nodes=a.split(' ');lights=b?b.split(' '):[]}
  else {nodes=shuffled(pick(nets).split(' ')).slice(0,8);lights=nodes.slice(1,3)}
  q={start:nodes[0],goal:nodes.at(-1),nodes:[nodes[0],...shuffled(nodes.slice(1,-1)),nodes.at(-1)],lights};
  let sol=echoPlan(q);
  if(sol&&(l<8||sol.length>=5&&sol.length<=9))return {...q,par:sol.length};
  if(l<8)throw Error('Unreachable course '+l)
 }
 return echoCourse(7)
}
// Flower workshop. R = rose, W = daisy, Y = sunflower. Cells are positional, goals are multisets.
const colors={R:'红',W:'白',Y:'黄'},species={R:'玫瑰',W:'雏菊',Y:'向日葵'},names=['夏姐','阿宁','林舟'];
const F_LEVELS=[
 ['初次开店','数量','一束花，两种颜色'],
 ['给朋友的信','各、再','按顺序读两张小票'],
 ['花束互换','只要','两束花，交换两枝'],
 ['最后一束','不要','三束花共用九枝'],
 ['街角午后','比……多','三位顾客，一起满足'],
 ['多问一句','确认','夏姐的红白花束'],
 ['临时来电','改单','有一位顾客会改变主意'],
 ['雨前十分钟','比较','每束四枝，重新分配'],
 ['周末赶集','随机','随机库存和临时改动']
];
const codeRow=s=>[...s].sort().join('');
const sameRow=(a,b)=>codeRow(a)===codeRow(b);
const tableKey=rows=>rows.map(codeRow).join('|');
function moveBud(rows,a,b){
 const result=rows.slice(),[i,j]=a,[k,m]=b;
 const x=rows[i].split(''),y=rows[k].split('');
 [x[j],y[m]]=[y[m],x[j]];
 result[i]=x.join('');result[k]=y.join('');return result
}
function flowerPlan(rows,target){
 const dest=tableKey(target),queue=[[rows,[]]],seen=new Set([tableKey(rows)]);
 if(!sameRow(rows.join(''),target.join('')))return null;
 for(let h=0;h<queue.length;h++){
  const [v,p]=queue[h];if(tableKey(v)===dest)return p;
  for(let i=0;i<v.length-1;i++)for(let k=i+1;k<v.length;k++)
   for(let a=0;a<v[i].length;a++)for(let b=0;b<v[k].length;b++){
    if(v[i][a]===v[k][b])continue;
    const step=[[i,a],[k,b]],m=moveBud(v,...step),key=tableKey(m);
    if(seen.has(key))continue;
    seen.add(key);queue.push([m,[...p,step]])
   }
 }
 return null
}
function order(who,goal,text,gloss){return {who,goal,text,gloss}}
const numWords=['零','一','两','三','四'];
function newShop(l){
 let rows,orders,ask=false,revision=null;
 if(l===0){orders=[order(1,'RRW','两枝红花，一枝白花。','Two red flowers and one white flower.')]}
 if(l===1){orders=[order(2,'RYY','红花、黄花各一枝，再加一枝黄花。','One red and one yellow, then one more yellow.'),order(0,'WWY','两枝白花，再配一枝黄花。','Two white ones, plus one yellow.')]}
 if(l===2){orders=[order(1,'RRW','只要两枝红花和一枝白花。','Only two reds and one white.'),order(2,'WYY','一枝白花，剩下的全要黄花。','One white, all the rest yellow.')];rows=['RYW','RYW']}
 if(l===3){orders=[order(0,'WYY','不要红花，黄花要两枝。','No red. Two yellow flowers.'),order(1,'RRW','一共三枝，不要黄花。白花一枝就够了。','Three in total. No yellow. Just one white.'),order(2,'RWY','三种颜色各来一枝。','One of each color.')];rows=['RRW','WYY','RWY']}
 if(l>=4){
  const [r,w,y]=l===8?shuffled(['R','W','Y']):['R','W','Y'];
  const [a,b,c]=[colors[r],colors[w],colors[y]],people=l===8?shuffled([0,1,2]):[0,1,2];
  const eng={R:'red',W:'white',Y:'yellow'},[aa,bb,cc]=[eng[r],eng[w],eng[y]];
  const four=l===7,make=(less=false)=>{
   let x=less?'少':'多',tx=less?'fewer':'more';
   return [order(people[0],less?r+w+w:r+r+w,'只要'+a+'花和'+b+'花。'+a+'花比'+b+'花'+x+'一枝。','Only '+aa+' and '+bb+'. One '+tx+' '+aa+' than '+bb+'.'),
    order(people[1],less?r+r+y:r+y+y,b+'花不要。'+a+'花、'+c+'花都要。','No '+bb+'. Include both other colors.'),
    order(people[2],less?w+y+y:w+w+y,a+'花不要。'+b+'花、'+c+'花都要。','No '+aa+'. Include both other colors.')];
  };
  orders=make();
  if(l===5){ask=true;orders[0].before='红花和白花都要，一共三枝。';orders[0].question='红花、白花各要几枝？'}
  if(l===6||l===8)revision=make(true);
  if(four){
   orders=[order(0,'RRRW','不要黄花。红花比白花多两枝。','No yellow. Two more red than white.'),order(1,'RYYY','这束不要白花。黄花的数量是红花的三倍。','No white. Three times as many yellow as red.'),order(2,'WWWY','黄花只要一枝，其余全要白花。','Only one yellow. The rest white.')];
   rows=['WYWW','WRRR','YYYR']
  }else rows=l===5?['RRR','WWW','YYY']:['RWY','RWY','RWY'];
  if(l===8){for(let i=0;i<40;i++){const s=shuffled([...'RRRWWWYYY']).join('');rows=[s.slice(0,3),s.slice(3,6),s.slice(6)];if(flowerPlan(rows,orders.map(o=>o.goal))?.length>=3)break}}
 }
 const mix=l<=1;
 if(mix)rows=orders.map(()=>'');
 const par=mix?orders.reduce((v,o)=>v+o.goal.length,0):flowerPlan(rows,orders.map(o=>o.goal)).length;
 return {rows,orders,ask,revision,mix,par}
}
