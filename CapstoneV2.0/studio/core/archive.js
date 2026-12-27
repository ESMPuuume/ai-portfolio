/* Revalidate cross references on import. Never take an executable UI command
   (including history targets) or a new question from a learner profile. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./coach'),require('./teaching'),require('../data/curriculum.json'));
 else root.archiveReader=factory
})(globalThis,function(L,T,C){
'use strict';
const pages=new Set(['games','voice','paperSet','noteRoom','lens','river','retrain','dict','translate','article','first','basic','chat','quiz','order','writing']);
const own=(o,k)=>Object.hasOwn(o,k),key=k=>L.idOK(k)&&own(T.topics,k);
const good=(cond)=>{if(!cond)throw Error('invalid learning data')};
const str=(v,n=512)=>typeof v==='string'&&v.length<=n;
const timestamp=t=>Number.isSafeInteger(t)&&t>0&&t<8640000000000000;
const fields=(x,attrs,cap)=>attrs.split(' ').every(k=>str(x[k],cap));
const flag=x=>typeof x==='boolean';
const groupCheck=(arr,n)=>Array.isArray(arr)&&arr.length<=n;
const level=s=>s==='0'||C.levels.includes(s);
return function(raw){
 const p=L.parse(raw),ids=new Set();
 const identify=x=>{good(!ids.has(x.id)&&timestamp(x.at));ids.add(x.id)};
 const message=m=>good(['ai','me'].includes(m.role)&&str(m.text,4300));
 good(fields(p,'query translation material topic',4500)&&str(p.query,1000)&&str(p.translation,1200)&&str(p.topic,440));
 good(p.events.every(e=>key(e.k)));
 good(p.notes.every(q=>own(T.catalog,q))&&p.retired.every(key));
 for(const x of p.vocab){identify(x);good(key(x.k)&&fields(x,'word py s meaning',800))}
 for(const x of p.files){
  identify(x);
  good(key(x.card)&&str(x.text,8100)&&fields(x,'title origin art question reply',780)&&groupCheck(x.messages,32));
  if(x.lastReply!==undefined)good(str(x.lastReply,650));
  if(x.comparison)good(fields(x.comparison,'cue explain',950)&&(x.comparison.from==null||str(x.comparison.from,4100)));
  for(const m of x.messages){message(m);if(m.role==='ai')good(str(m.quote,8200)&&str(m.method,160)&&Number.isInteger(m.idx)&&m.idx>=0&&m.idx<=60&&(!m.quote||x.text.includes(m.quote)))}
 }
 for(const d of p.drafts){
  identify(d);good(['free','level','chart'].includes(d.type)&&key(d.k)&&level(d.level)&&fields(d,'title assignment',630)&&fields(d,'source text',8100));
  good(groupCheck(d.versions,5)&&groupCheck(d.ignored,30)&&groupCheck(d.edits,24)&&flag(d.saved)&&flag(d.example)&&(d.base==null||str(d.base,7500)));
  good(d.versions.every(v=>str(v.text,7500)&&timestamp(v.at))&&d.ignored.every(v=>str(v,360))&&d.edits.every(t=>key(t.k)&&timestamp(t.at)&&fields(t,'before after note',550)));
 }
 for(const c of p.convos){
  identify(c);
  good(own(C.dialogues,c.type)&&key(c.skill)&&(c.skill===T.plan(c.type,c.topic).skill||c.skill===C.dialogues[c.type].skill)&&fields(c,'title topic input',720)&&flag(c.help)&&flag(c.continued)&&groupCheck(c.messages,44));
  for(const m of c.messages){message(m);good(m.en===undefined||str(m.en,5000));if(m.working!==undefined)delete m.working}
  if(c.outcome){const o=c.outcome;good(key(o.k)&&[o.a,o.b,o.done].every(flag)&&fields(o,'guide frame hint praise',800))}
 }
 for(const [id,r]of Object.entries(p.exams)){
   good(['read','vocabulary','gaps','listen','one'].includes(r.part)&&[2,3].includes(r.nav)&&str(r.title,110)&&timestamp(r.at));
   good(groupCheck(r.ids,16)&&r.ids.length>0&&r.index<r.ids.length&&r.ids.every(q=>L.idOK(q)&&own(T.catalog,q)));
   good([r.results,r.hints,r.picks,r.misses].every(arr=>Array.isArray(arr)&&arr.length===r.ids.length));
   if(r.part==='one')good(r.level===''&&r.ids.length===1&&id==='one'+r.ids[0]);
   else{
     good(C.levels.includes(r.level));
     const legacy=id==='readL'+r.level&&r.part==='read';
     good(legacy||id===(['gaps','listen'].includes(r.part)?r.part:r.part==='read'?'readingL'+r.level:r.part+'L'+r.level));
     good((legacy?T.oldGroup:T.group)(r.level,r.part).map(x=>x.id).join('|')===r.ids.join('|'))
   }
   r.ids.forEach((s,i)=>{
     const q=T.catalog[s],a=r.results[i],valid=x=>Number.isInteger(x)&&x>=-1&&x<q.choices.length;
     good(flag(r.hints[i])&&valid(r.picks[i])&&valid(r.misses[i])&&(!a||(a.pick===q.ans&&['fix','solo','guided','repeat'].includes(a.tag))))
   })
 }
 for(const h of p.history.concat(p.last?[p.last]:[])){
  good(pages.has(h.page)&&fields(h,'page key title sub art',170)&&timestamp(h.at)&&(!h.key||L.idOK(h.key)||/^\d$/.test(h.key)));
  if(h.full!=null)good(str(h.full,1200));
  if(h.page==='article')good(p.files.some(t=>t.id===h.key));
  if(h.page==='chat')good(p.convos.some(t=>t.id===h.key));
  if(h.page==='writing')good(p.drafts.some(t=>t.id===h.key));
  if(h.page==='quiz')good(own(p.exams,h.key));
  if(h.page==='order')good(!!C.order[Number(h.key)])
 }
 const u=p.campus,group=(o,n)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length<=n;
 good(flag(u.night)&&flag(u.first)&&str(u.room,36)&&groupCheck(u.events,600)&&groupCheck(u.starred,65)&&u.starred.every(L.idOK)&&groupCheck(u.retired,72)&&u.retired.every(L.idOK));
 good(u.events.every(e=>L.idOK(e.k)&&L.idOK(e.q)&&timestamp(e.at)&&fields(e,'src a text kind why',510)&&flag(e.hint)&&['look','pass','save','miss','flag','guided','hint','edit','fix','repeat','solo','practice'].includes(e.out)));
 good(group(u.notes,100)&&group(u.heard,40)&&group(u.talks,10)&&group(u.sheets,10));
 for(const [k,v] of Object.entries(u.talks)){
   good(['book','milk','home','shift'].includes(k)&&fields(v,'draft base sent note',1250)&&flag(v.help)&&flag(v.done)&&groupCheck(v.changes,8)&&v.changes.every(x=>str(x,1220)));
 }
 for(const [k,v]of Object.entries(u.notes)){
  good(L.idOK(k)&&str(v,1200));
  if(/^draft\.ph\.[01]\./.test(k))delete u.notes[k];
 }
 for(const [k,v]of Object.entries(u.heard))good(L.idOK(k)&&Number.isInteger(v)&&v>=0&&v<1000000);
 for(const [k,v]of Object.entries(u.sheets)){
   good(/^q[34][01]$/.test(k)&&groupCheck(v.picks,5)&&v.picks.length===5&&v.picks.every(x=>str(x,15))&&flag(v.done)&&Number.isInteger(v.elapsed)&&v.elapsed>=0&&v.elapsed<=99999999);
   good(flag(v.pen)&&flag(v.assisted)&&(!v.pen||k[1]==='3')&&(!v.done||v.pen||v.picks.every(x=>k[1]==='3'?/^\p{Script=Han}$/u.test(x):/^[A-F]$/.test(x))));
   good(Array.isArray(v.tags)&&v.tags.length<=5&&v.tags.every(x=>str(x,20))&&Number.isInteger(v.round)&&v.round>=0)
 }
 if(u.game!=null){
   const a=u.game;
   good(group(a,20)&&a.ver===1&&group(a.levels,3)&&['ear','text','shop'].every(m=>group(a.levels[m],10))&&groupCheck(a.album,3)&&groupCheck(a.ended,3)&&[0,1,2].includes(a.style)&&group(a.flagged,320)&&group(a.records,20)&&[0,1,2,3].includes(a.ribbon));
   const shield=(o,path='',key='')=>{
     if(typeof o==='string'){
       const handwritten=['story.draft','story.text'].includes(path)||/^album\.[012]\.text$|^story\.drafts\.[012]$/.test(path);
       good(o.length<=1100&&(handwritten||!/[<>"]/.test(o)))
     }else if(o&&typeof o==='object'){
       for(const [k,v] of Object.entries(o))shield(v,(path?path+'.':'')+k,k)
     }else if(typeof o==='number')good(Math.abs(o)<1e13)
   };
   shield(a);
   const range=(n,hi)=>Number.isSafeInteger(n)&&n>=0&&n<=hi;
   const level3=i=>range(i,2),unique=xs=>new Set(xs).size===xs.length;
   const shot=t=>t&&[t.x,t.y,t.z].every(Number.isFinite)&&t.z>=1.0499&&t.z<=1.601&&[t.x,t.y].every(n=>n>=0&&n+1/t.z<=1.0001);
   const order=xs=>Array.isArray(xs)&&xs.length===6&&unique(xs)&&xs.every(n=>range(n,5));
   const tone=v=>typeof v==='string'&&/^(?:sh|[sbpjqm])[aoiue][a-z]{0,3}[1-4]$/.test(v);
   const flowers=(s,n)=>str(s,n)&&/^[RWY]*$/.test(s);
   good(flag(a.lowMotion)&&flag(a.night)&&a.ended.every(level3)&&unique(a.ended)&&unique(a.album.map(x=>x.choice))&&a.album.length===a.ended.length);
   for(const photo of a.album)good(a.ended.includes(photo.choice)&&level3(photo.level)&&str(photo.text,64)&&shot(photo.shot)&&range(photo.tokens,3));
   for(const k of ['ear','text','shop'])for(const [idx,v]of Object.entries(a.levels[k]))good(/^[0-8]$/.test(idx)&&range(v,3));
   if(a.counter){
     const v=a.counter,allowed=['RW','YR','WY'][v.round];
     good(range(v.idx,3)&&range(v.round,2)&&flowers(v.row,5)&&[...v.row].every(c=>allowed.includes(c))&&range(v.miss,1e7)&&flag(v.help)&&flag(v.asked));
     if(v.response!=null)good(str(v.response,160))
   }
   if(a.story){
     const g=a.story;
     good(level3(g.level)&&level3(g.endType)&&range(g.journey,11)&&Array.isArray(g.loc)&&g.loc.length===2&&g.loc.every(Number.isFinite));
     good(groupCheck(g.tokens,3)&&unique(g.tokens)&&g.tokens.every(t=>['bike','home','bench'].includes(t))&&groupCheck(g.pile,3)&&g.pile.every(c=>['R','W','Y'].includes(c)));
     good((g.tiles===null||order(g.tiles))&&groupCheck(g.photosUndo,40)&&g.photosUndo.every(order)&&(g.hand===null||range(g.hand,5)));
     good((g.shot===null||shot(g.shot))&&str(g.text,64)&&(g.draft==null||str(g.draft,65)));
     if(g.drafts!=null)good(group(g.drafts,3)&&Object.entries(g.drafts).every(([k,v])=>/^[012]$/.test(k)&&str(v,65)));
     good('met album letter ordered when gift signed done'.split(' ').every(x=>flag(g[x]))&&range(g.time,1440)&&(g.row===null||range(g.row,4)));
   }
   for(const z of [a.shop,a.echo])if(z)good(range(z.l,8)&&range(z.steps,1e8)&&range(z.tips,1e8)&&range(z.miss,1e8)&&flag(z.done));
   if(a.shop){
     const v=a.shop,n=v.l===0?1:v.l<3?2:3;
     const rows=xs=>Array.isArray(xs)&&xs.length===n&&xs.every((s,i)=>flowers(s,4)&&(v.mix?s.length<=3:s.length===(v.l===7?4:3)));
     const orders=xs=>Array.isArray(xs)&&xs.length===n&&xs.every(o=>level3(o.who)&&fields(o,'text gloss',260)&&flowers(o.goal,4)&&o.goal.length===(v.l===7?4:3));
     good(v.mix===(v.l<=1)&&orders(v.orders)&&(v.revision===null||orders(v.revision))&&rows(v.rows)&&rows(v.initial)&&groupCheck(v.edits,80)&&v.edits.every(rows)&&range(v.active,n-1));
     if(v.held!=null)good(Array.isArray(v.held)&&v.held.length===2&&range(v.held[0],n-1)&&range(v.held[1],v.rows[v.held[0]].length-1));
     good(groupCheck(v.checked,3)&&v.checked.every(s=>s==='err'||s==='ok'))
   }
   if(a.echo){
     const h=a.echo,q=h.q;
     good(flag(h.listen)&&tone(h.pos)&&range(h.idx,1e8)&&(h.selected==null||tone(h.selected))&&groupCheck(h.trail,1400)&&h.trail.every(tone));
     good(groupCheck(h.used,65)&&h.used.every(s=>Array.isArray(s)&&s.length===2&&s.every(tone)));
     if(h.l<4){
       good(Array.isArray(q.rounds)&&q.rounds.length===[3,4,4,5][h.l]&&(h.done?h.idx===q.rounds.length:h.idx<q.rounds.length));
       for(const r of q.rounds)good(level3(r.d)&&tone(r.start)&&groupCheck(r.options,3)&&r.options.length>=2&&r.options.every(tone))
     }else{
       good(Array.isArray(q.nodes)&&[5,7,8].includes(q.nodes.length)&&unique(q.nodes)&&q.nodes.every(tone));
       const valid=x=>q.nodes.includes(x);
       good(valid(q.start)&&valid(q.goal)&&valid(h.pos)&&h.trail.every(valid)&&groupCheck(q.lights,2)&&q.lights.every(valid)&&groupCheck(h.lit,2)&&h.lit.every(x=>q.lights.includes(x)))
     }
   }
 }
 return p
}
});
