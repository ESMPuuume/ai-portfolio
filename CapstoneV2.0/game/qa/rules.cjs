const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
let randomSeed=26931;function random(){randomSeed=(1664525*randomSeed+1013904223)>>>0;return randomSeed/4294967296}
const ctx={console,fs,assert,S:{story:null},two:n=>('0'+n).slice(-2),Math:Object.assign(Object.create(Math),{random}),window:{addEventListener(){}}};
vm.runInNewContext(fs.readFileSync('src/rules.js','utf8')+'\n'+fs.readFileSync('src/story.js','utf8')+'\n('+verify.toString()+')()',ctx);
function verify(){
 const labels=Object.keys(syls).sort(),audio=fs.readdirSync('audio').map(s=>s.slice(0,-4)).sort();
 assert.equal(labels.join('|'),audio.join('|'));
 assert.equal(py('shang4'),'shàng');assert.equal(py('jing4'),'jìng');assert.equal(py('mai3'),'mǎi');
 const reached=new Set();
 for(let [d,items] of PAIRS.entries())for(let row of items){
  let [a,b]=row.split(' ');assert.deepEqual(changes(a,b),[d])
 }
 let questions=0,routesChecked=0;
 for(let j=0;j<250;j++)for(let l=0;l<9;l++){
  const q=echoCourse(l);
  if(l<4){
   for(let {start,options,d} of q.rounds){
    assert.ok(options.length>=2);let match=options.filter(k=>changes(start,k).join(',')===String(d));
    assert.equal(match.length,1);[start,...options].forEach(k=>{assert.ok(labels.includes(k));reached.add(k)});questions++
   }
  }else{
   let sol=echoPlan(q),cur=q.start,got=[];assert.equal(sol.length,q.par);
   for(let k of q.nodes){assert.ok(labels.includes(k));reached.add(k)}
   for(let k of sol){assert.equal(changes(cur,k).length,1);if(q.lights.includes(k)&&!got.includes(k))got.push(k);cur=k}
   assert.equal(cur,q.goal);assert.equal(got.length,q.lights.length);
   const reachable=new Set([q.start]);for(const v of reachable)for(const a of q.nodes)if(a!==q.goal&&changes(a,v).length===1)reachable.add(a);
   for(const pos of reachable)assert.ok(echoPlan(q,pos,[]));
   routesChecked++
  }
 }
 console.log('Audio inventory',audio.length,'assets; syllables used in this sample',reached.size,'other keys',labels.filter(x=>!reached.has(x)).join(','));
 console.log('Echo:',questions,'single-solution steps +',routesChecked,'routes with reachable goal and required lamps.');
 let puzzles=0,revised=0;
 for(let l=0;l<9;l++){
  let counts=[];
  for(let k=0;k<(l===8?220:1);k++){
   let g=newShop(l);if(g.mix){assert.equal(g.par,g.orders.reduce((s,r)=>s+r.goal.length,0));continue}
   let dest=g.orders.map(o=>o.goal);
   let v=g.rows;const apply=t=>{let plan=flowerPlan(v,t);assert.ok(plan);for(let step of plan)v=moveBud(v,...step);assert.equal(tableKey(v),tableKey(t));return plan};
   const plan=apply(dest);assert.equal(g.par,plan.length);assert.ok(g.par>0);counts.push(plan.length);puzzles++;
   if(g.revision){const repl=apply(g.revision.map(o=>o.goal));assert.equal(repl.length,2);revised++}
  }
  if(counts.length)console.log('Shop',l+1,'min swaps',Math.min(...counts),'-',Math.max(...counts));
 }
 console.log('Shop:',puzzles,'swaps; revised orders checked',revised);
 const perms=a=>a.length?a.flatMap((v,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[v,...p])):[[]];
 for(let l=0;l<3;l++){
  let valid=perms(seq(6)).filter(p=>anchors(l).every(j=>p[j]===j)&&clueCheck(l,p).every(Boolean));
  assert.equal(valid.length,1);assert.equal(valid[0].join(''),'012345');for(let i=0;i<150;i++){
   const t=photoStart(l);assert.ok(bestPhotoChanges(t)>=[2,3,4][l]);assert.ok(anchors(l).every(j=>t[j]===j))
  }
  assert.equal(fmt(meetingTime(l)),['17:00','17:30','18:15'][l]);
  for(let journey=0;journey<12;journey++){
   let t=timetableCase({level:l,journey});
   assert.equal(t.l,l);
   let route=buses.filter(b=>b[1]==='临江').map(b=>b[0]);
   const origin=route.findIndex(time=>t.msg.includes(time));
   const changed=origin+(t.msg.includes('前一班')?-1:t.msg.includes('下一班')?1:0);
   assert.ok(origin>=0&&route[changed]);assert.equal(buses[t.row][0],route[changed]);
   const [hr,min]=route[changed].split(':').map(Number);
   assert.equal(t.meet,hr*60+min+(l===2?15:0)-(t.msg.includes('十五分钟')?15:t.msg.includes('十分钟')?10:5));
  }
  // In the new illustration Lin's hair reaches the top of the frame.
  // The former reference crop starts too low. A complete crop must also
  // reject a lost bouquet, an off-screen crane and an overly wide shot.
  assert.ok(checkShot({x:.045,y:.01,z:1.15},l).every(r=>r[1]));
  assert.equal(checkShot({x:.045,y:.055,z:1.15},l)[0][1],false);
  assert.equal(checkShot({x:.045,y:.082,z:1.45},l)[0][1],false);
  if(l>=1)assert.equal(checkShot({x:.05,y:0,z:1.23},l)[1][1],false);
  if(l===2){
   assert.deepEqual([...checkShot({x:.12,y:.01,z:1.15},2).map(t=>t[1])],[true,true,false,true]);
   assert.deepEqual([...checkShot({x:.03,y:.01,z:1.10},2).map(t=>t[1])],[true,true,true,false])
  }
 }
 console.log('Album: 720 permutations per difficulty, exactly one valid arrangement each. 450 opening shuffles. 36 timetable readings by wording and camera bounds checked.');
 let walks=0;for(let a of Object.values(places))for(let b of Object.values(places)){
  let aa=a.slice(0,2),bb=b.slice(0,2);let p=walkPath(aa,bb);assert.ok(onRoad(...aa)&&onRoad(...bb));assert.ok(p.length);assert.equal(p.at(-1).join('/'),bb.join('/'));walks++
 }
 console.log('Walkable map:',walks,'ordered landmark pairs.');console.log('PASS')
}
