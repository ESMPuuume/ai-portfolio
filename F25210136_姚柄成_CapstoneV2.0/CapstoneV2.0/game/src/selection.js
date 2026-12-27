// Miniatures are diagrams of the level mechanics, independent of stars earned.
const previewShell=(content,w=160,h=44)=>`<svg class="stage-preview" viewBox="0 0 ${w} ${h}" aria-hidden="true" fill="none" stroke="#543939" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;
const previewStone=(x,y)=>`<g transform="translate(${x},${y})"><ellipse cy="4" rx="11" ry="5.5" fill="#527b80"/><ellipse rx="11" ry="6" fill="#fff0bf"/><path d="M-5 0q4-3 8-1" stroke="#da9d56"/></g>`;
const previewLamp=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 -16v31m-4-26h8" stroke="#663b46" stroke-width="2.6"/><path fill="#e86742" d="M-5-10C-15-5-10 9-4 10H4C12 7 13-6 5-10Z"/><ellipse rx="4.7" ry="10" fill="#ffcb66"/><path d="M0-6V4" stroke="#fff7bb" stroke-width="2.5"/><path d="M-5 10H5M0 11v6"/></g>`;
const craneStamp=`<g transform="translate(20,23)"><path d="M-16-3l15 5 7-12 5 3 8 1-7 3-9 11-9 1Z" fill="#ffcf75"/><path d="M-9-12L6 3l-13 4Z" fill="#ffefba"/><path d="M-7 7L2 1"/><circle cx="8" cy="-6" r="1.2" fill="#422b43" stroke="none"/></g>`;
function streamMini(l){
 let track='<path fill="#bcded9" stroke="none" d="M4 23Q40 2 79 12T156 16Q166 33 131 35T62 33Q10 44 4 23"/>';
 const edges=d=>`<path class="current-track" d="${d}" stroke="#39797d" stroke-width="2.3" stroke-dasharray="3.5 5"/>`;
 if(l<=2){
  const candidates=[[70,17],[119,25],...(l?[[94,32]]:[])];
  track+=edges('M30 23L70 17L119 25')+candidates.map(p=>previewStone(...p)).join('');
  if(l===2)track+='<path d="M70 8l10-5m12 2l9 6 7-5m14-1l11 9" stroke="#b93f3b" stroke-width="2.5"/>'
 }else if(l===3){
  track+='<path d="M39 20Q78-10 128 17l-2-7m2 7-8 1 M122 29Q85 53 42 27l2 7m-2-7h8" stroke="#4b776c" stroke-width="2.2"/>';
  track+='<circle cx="66" cy="21" r="6" fill="#e6664f"/><path d="m84 14 7 7-7 7-7-7Z" fill="#ffcd6c"/><rect x="96" y="15" width="12" height="12" rx="2" fill="#8cbca4"/>'
 }else{
  track+=edges(['M28 22 65 10 119 22 65 34 28 22','M28 24 64 10 101 33 135 14 93 10 62 32 28 24','M28 19 54 28 95 19 129 27','M28 21 62 15 99 29 135 16','M29 23C46 0 78 40 107 17S152 32 142 35Q116 43 78 21T28 23'][l-4]);
  if(l===4||l===5)track+=(l===4?[[65,9],[65,31],[119,20]]:[[63,8],[66,30],[103,30],[126,11]]).map(p=>previewStone(...p)).join('');
  if(l===6)track+=previewStone(55,27)+previewLamp(94,20);
  if(l>6)track+=previewLamp(60,19)+previewLamp(l===7?100:95,23);
  if(l===8)track+='<path d="M110 9q10 0 16 11l5 9 7-1-4-4m4 4-4 5M110 31q10 0 16-11l5-8h7l-4-4m4 4-4 4" stroke="#8c403b" stroke-width="2.4"/>'
 }
 return previewShell(track+craneStamp)
}
function bud(x,y,col){
 return `<g transform="translate(${x} ${y})" fill="${col}" stroke-width="1.2"><path d="M-6 0Q-10-6-4-6Q0-11 4-6Q11-6 6 0Q10 6 3 6Q0 11-4 6Q-11 5-6 0Z"/><circle r="2.5" fill="#ffe39c"/></g>`
}
function flowerMini(l){
 const c=['#e4755d','#fff7e3','#ffca4f'];
 const ribbon=`<path d="M-11 7q7-7 11 0q6-6 11-1l-2 6-9-4-8 5Z" fill="#bf5362"/><circle cy="8" r="2.4" fill="#ffe7a2"/>`;
 const bouquet=(x,t=0,scale=1)=>`<g transform="translate(${x} 22) scale(${scale}) rotate(${t*7-7})"><path d="M-17-4 0-14 17-5 3 19H-4Z" fill="#f0b983"/><path d="M18-7-5 18l10 1Z" fill="#ffe9b5"/>${[[-11,-5],[11,-6],[0,-11]].map(([x,y],i)=>bud(x,y,c[(i+t)%3])).join('')}${ribbon}</g>`;
 const slip=(x,angle,a)=>`<g transform="translate(${x} 22) rotate(${angle})"><path d="M-14-17H14V17L8 14 3 17-2 14-7 17-14 14Z" fill="#fff7db"/>${a===1?'<path d="M-5-6c1-9 15-5 9 2l-4 4v3m0 4v1" stroke-width="3.6" stroke="#a34a40"/>':'<path d="M-8-9h16M-8-3h12M-8 4H7" stroke="#987353" stroke-width="2"/>'}${a===2?'<path d="M-18 4L15-13M-12 0L14-7" stroke="#ce4032" stroke-width="2.4"/>':''}</g>`;
 let art='';
 if(l===0)art=bouquet(78,0,1.05);
 if(l===1)art=slip(47,-10)+bouquet(82,0,.87)+slip(112,10);
 if(l===2)art=bouquet(39,0,.9)+bouquet(120,1,.9)+'<path d="M65 17H95l-6-5m6 5-6 5m6 5H65l6-5m-6 5 6 5" stroke="#964d42" stroke-width="2.5"/>';
 if(l===3||l===4||l===6||l===8){
  art+='<path d="M23 22h103l-8 17H30Z" fill="#eab37f"/><path d="M36 28h76m-69 5h61" stroke="#bb7b48"/>';
  for(const [i,x]of [42,73,104].entries())art+=bouquet(x,i,.8);
  if(l===4)art+='<path d="M126 11l15 9-15 9" stroke="#9c4836" stroke-width="4"/>';
  if(l===6||l===8)art+=slip(129,10,2);
  if(l===8)art+='<path d="M4 11Q13 10 22 32h7l-4-3m4 3-4 3M4 32Q13 32 22 11h7l-4-3m4 3-4 3" stroke="#9a4b40" stroke-width="2.4"/>'
 }
 if(l===5)art=bouquet(57)+slip(92,4,1);
 if(l===7)art='<path d="M27 20H133L124 34H36Z" fill="#e7b97e"/>'+[0,1,2,3].map(i=>'<g transform="translate('+(43+24*i)+',17) scale(1.33)">'+bud(0,0,c[i%3])+'</g>').join('');
 return previewShell(art)
}
function filmSignature(n){
 let frames=seq(6).map((i)=>{
  const filled=anchors(n).includes(i);
  return `<g transform="translate(${6+i*23} 8)"><rect width="19" height="22" rx="2.4" stroke="none" fill="${filled?'#ffdb83':'#f9e7c7'}"/>${filled?'<path d="m1 18 6-8 5 4 3-5 3 9Z" fill="#47756a" stroke="none"/><circle cx="5" cy="6" r="3" fill="#dd6950" stroke="none"/>':'<path d="M6 11h7" stroke="#ac876c" stroke-width="2.1"/>'} </g>`
 }).join('');
 return previewShell('<rect x="1" y="1" width="146" height="36" rx="4" fill="#463542"/><path d="M7 4h134M7 34h134" stroke="#ffefd8" stroke-width="2.6" stroke-dasharray="4 5.6"/>'+frames,148,38)
}
function difficultyScene(n){
 const text=['你能帮我把相册还给阿宁吗？','这本相册是阿宁借给我的，我还没还呢。','谁知道她今天就走，偏偏店里只剩我一个人……'][n];
 return `<div class="filmSample"><span>“${text}”</span><div class="ticketEdge">${I('Ticket',22)}${n?'<del>17:10</del>':''}<b>17:40</b>${n===2?'<i>晚点</i>':''}</div></div>`
}
