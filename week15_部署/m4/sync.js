"use strict";
const $ = id => document.getElementById(id);
const key = document.body.dataset.host;
document.body.removeAttribute("data-host");
const teacher = Boolean(key);
const opts = ["甲","乙"];
const names = ["听诗辨字","换境辨音","看景选字"];
const stage = {waiting:"候课中", open:"作答中", locked:"已收题", revealed:"讲解中"};
const openLabel = {waiting:"发布第 1 题", open:"停止作答", locked:"公布答案"};
const hold = $("audio");
let current = null, invitation = null, code = "", seat = "", session = null, ack = null;
let picked = null, cycle = 0, timer, tasks = Promise.resolve(), busy = false, connected = false;
let covered = false, requiresReload = false;
const show = (id, yes=true) => {$(id).hidden = !yes;};
function put(id, value) { if ($(id).textContent !== String(value)) $(id).textContent = value; }
function node(tag, value, cls="") {
  const el=document.createElement(tag);
  if (value !== null) el.textContent = value;
  if (cls) el.className = cls;
  return el;
}
function remember(k,v) {
  try { sessionStorage.setItem(k,v); } catch {}
}
function saved(k) {
  try { return sessionStorage.getItem(k); } catch { return null; }
}
function seatId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
}
function linkState(ok,label) {
  connected = ok;
  put("connection",label);
  $("connection").dataset.ok=ok?"yes":"no";
  enableInputs();
}
function alertUser(message="") {
  const id=$("share").open ? "networkError" : "error";
  put(id,message);
  show(id,!!message);
}
function stopVoice() {
  hold.pause();
  hold.currentTime=0;
  put("listen","▶　听诗句");
}
$("listen").onclick = async()=>{
  if (!hold.paused) return stopVoice();
  try { await hold.play(); } catch { alertUser("音频未能播放，请检查连接后再点一次。"); }
};
hold.onplay=()=>put("listen","Ⅱ　停止播放");
hold.onended=stopVoice;
document.body.className=teacher?"teacher":"student";
document.title=(teacher?"教师讲台":"学生答题")+" · 山水之间";
put("mode",teacher?"同步课堂 · 教师讲台":"同步课堂 · 学生答题");
function enter(newCode) {
  cycle++;
  clearTimeout(timer);
  current=null;
  session=null;
  ack=null;
  code=newCode;
  picked=null;
  seat=saved("seat-"+code)||seatId();
  remember("seat-"+code,seat);
  history.replaceState(null,"","/join#"+code);
  try {
    const progress=JSON.parse(saved("ack-"+code)||"null");
    if(progress) [session,ack]=progress;
  } catch {}
  put("connection","加入中");
  queue();
}
function leave(message) {
  cycle++;
  clearTimeout(timer);
  busy=false;
  stopVoice();
  current=null; code=""; session=null; ack=null;
  history.replaceState(null,"","/join");
  for(const id of ["live","finish","leave"]) show(id,false);
  show("enter");
  $("code").value="";
  linkState(false,"等待加入");
  $("joinForm").querySelector("button").disabled=false;
  put("foot","不采集姓名、录音或照片");
  alertUser(message);
}
$("joinForm").onsubmit=e=>{e.preventDefault();enter($("code").value.trim());};
$("leave").onclick=()=>leave("");
function setProgress(s) {
  const items=names.map((name,index)=>{
    const part=node("div",null,index===s.index?"current":index<s.index?"done":"");
    part.append(node("b",index<s.index?"✓":index+1),node("span",name));
    if(index===s.index) part.setAttribute("aria-current","step");
    return part;
  });
  $("steps").replaceChildren(...items);
  document.body.dataset.phase=s.phase;
  put("phase",stage[s.phase]);
  $("phase").dataset.phase=s.phase;
}
function lineText(text,solution,question) {
  const el=$("line");
  if (!text.includes("□")) return put("line",text);
  const [a,b]=text.split("□");
  el.replaceChildren(a,node("span",solution?question.options[solution.correct]:"□","box"),b);
}
function chart(s) {
  const conceal=teacher && covered && s.phase!=="revealed" && s.phase!=="waiting";
  const visible=!!s.counts;
  show("distribution",visible);
  if(!visible) return;
  const total=s.counts[0]+s.counts[1];
  put("chartTitle",s.phase==="waiting"?"本题选项":"全班选择");
  put("base",s.phase==="waiting"?"发题后开始统计":"已答 "+total+" 席");
  show("cover",teacher && ["open","locked"].includes(s.phase));
  put("cover",conceal?"查看分布":"遮住分布");
  show("bars",!conceal);
  const lines=s.question.options.map((word,i)=>{
    const count=s.counts[i];
    const percent=total?100*count/total:0;
    const cls=!s.solution?"":s.solution.correct===i?" correct":" dim";
    const line=node("div",null,"bar"+cls);
    const title=node("div",null,"barHead"), tag=node("span",null);
    tag.append(node("i",opts[i]),node("strong",word));
    if(s.solution?.correct===i) tag.append(node("em","参考答案"));
    const value=node("span",null);
    if(s.phase!=="waiting") {
      value.append(node("b",count)," 票　"+(total?Number(percent.toFixed(1))+"%":"—"));
    }
    title.append(tag,value);
    const track=node("div",null,"track"), ink=node("span",null);
    ink.style.width=percent+"%";
    track.append(ink); line.append(title,track);
    return line;
  });
  $("bars").replaceChildren(...lines);
  let help="比例按本题已答席位计算。未作答席位单列。";
  if(teacher && s.phase==="waiting") help="先让学生加入，再发布这道题。发题前，学生页不会显示题干。";
  else if(conceal) help="投影已隐藏票数分布。公布答案后将自动展示。";
  else if(!total) help="尚未收到选择，暂不计算百分比。";
  else if(teacher && s.phase==="open") help="比例按已答席位计算。学生页暂时只显示自己的选择。";
  else if(!teacher) help="比例按本题已答席位计算，不含未作答的同学。";
  put("chartNote",help);
}
function renderChoices(s) {
  const can=s.phase==="open";
  const saved=s.mine===0||s.mine===1;
  for (const [i,b] of Array.from($("picks").children).entries()) {
    b.querySelector("strong").textContent=s.question.options[i];
    b.setAttribute("aria-pressed",String(picked===i));
    b.disabled=!can||busy||!connected;
  }
  show("submit",can);
  $("submit").disabled=!connected||busy||!can||picked===null||picked===s.mine;
  put("submit",busy?"正在提交…":saved?(picked===s.mine?"已提交 ✓":"更新选择"):"提交选择");
  let note=can?"选好后请点“提交选择”。收题前可以改选。":"老师已收题，请等老师公布答案。";
  if(saved){
    note="已记录「"+s.question.options[s.mine]+"」。"+(can?
      (picked===s.mine?"收题前可以改选，每席只计一票。":"新选择还没有提交。"):"本题已停止作答。");
  } else if(s.phase==="revealed") note="本题未作答，不计入选项比例。";
  put("receipt",note);
}
function enableInputs() {
  for(const id of ["advance","end","restart","enable","disable","refreshIP"]) {
    $(id).disabled=busy||!connected;
  }
  if(!$("interfaces").value) $("enable").disabled=true;
  if(!teacher && current?.question) renderChoices(current);
}
function nextAction(s) {
  if(s.phase==="waiting") return "publish";
  if(s.phase==="open") return "lock";
  if(s.phase==="locked") return "reveal";
  return s.index+1<s.size?"publish":"end";
}
function panel(s) {
  const total=s.counts.reduce((i,j)=>i+j,0);
  const n=s.at_lock??s.seats;
  put("seatLabel",s.at_lock===undefined?"已加入":"收题时加入");
  put("joined",n); put("submitted",total); put("left",n-total);
  put("hostCode",s.code);
  put("advance",openLabel[s.phase] || (s.index+1<s.size?"发布第 "+(s.index+2)+" 题":"结束并查看回顾"));
  let hint="发题后，学生可独立选择，也可以改选。";
  if(s.phase==="open") hint=n===0?"还没有学生加入。可以先打开本机学生页试答。":
    n===total?"已加入的席位都已作答，可以收题。":"还有 "+(n-total)+" 席未作答。收题后不能改票。";
  if(s.phase==="locked") hint="收题成功。可以先听听同学们的理由，再一起看答案。";
  if(s.phase==="revealed") hint=total===0?"本题未收到作答。先请一位同学口头解释。":
    s.counts[s.solution.correct]===0?"大家都选了另一个答案。请先听听理由，再读一次原句。":
    s.counts[1-s.solution.correct]>0?"答案有分歧。请同学说说，哪个词帮他做出了选择？":"请一位同学解释理由，再换个语境试试。";
  put("guidance",hint);
}
function renderInvite(inv) {
  if(!inv || !current) return;
  const same=invitation && JSON.stringify(invitation)===JSON.stringify(inv);
  invitation=inv;
  if(same) return;
  $("localStudent").href=inv.local;
  $("shareLocal").href=inv.local;
  put("range",inv.lan?"同网已开启":"仅本机");
  put("network",inv.lan?"显示扫码大图":"让手机加入");
  show("lanSetup",!inv.lan); show("lanActive",!!inv.lan);
  show("qrSmall",!!inv.lan&&inv.qr); show("qr",!!inv.lan&&inv.qr);
  put("localNote",inv.lan?"扫码或使用学生链接。离开教室前请关闭同网入口。":"每开一个独立学生页，增加一个答题席。刷新原页会保留答案。");
  const list=$("interfaces"), prior=list.value;
  list.replaceChildren();
  for(const ip of inv.interfaces) list.add(new Option(ip,ip));
  if(!list.options.length) list.add(new Option("未发现可用地址",""));
  if(inv.interfaces.includes(prior)) list.value=prior;
  if(inv.lan) {
    $("studentURL").href=inv.lan;
    put("studentURL",inv.lan);
    put("shareCode","课堂码　"+current.code);
    put("shareInfo","手机与教师机连接同一个可信网络，使用手机浏览器加入。");
    put("qrHelp",inv.qr?"用手机扫码，或在浏览器中打开下方地址。":"本机未安装二维码组件。请在手机浏览器输入下方完整地址。");
    if(inv.qr) {
      const src="/invite.png?v="+Date.now();
      $("qr").src=src; $("miniCode").src=src;
    }
  } else {
    put("shareInfo","本机学生页随时可用。");
    for(const id of ["qr","miniCode"]) $(id).removeAttribute("src");
    $("studentURL").removeAttribute("href");
    put("studentURL","");
  }
}
function renderSummary(s) {
  const list=s.summary;
  put("summaryTitle",teacher?"已公布的题目":"我的课堂回顾");
  const items=list.map((row,i)=>{
    const part=node("article",null);
    const total=row.counts[0]+row.counts[1];
    const answer=row.options[row.correct];
    const title=(i+1)+"　"+row.line.replace("□",answer);
    part.append(node("h3",title));
    if(teacher){
      const stats=row.counts.map((c,k)=>row.options[k]+" "+c+" 票").join("　·　");
      part.append(node("p",stats+"　·　未答 "+(row.seats-total)+" 席"));
    }else{
      const mine=row.mine===null?"未作答":row.options[row.mine];
      part.append(node("p","我的选择　"+mine+"　　参考答案　"+answer));
    }
    part.append(node("p",row.why,"fine"));
    return part;
  });
  $("rows").replaceChildren(...items);
  put("scope",!list.length?"本次没有已公布的题目。":teacher?
    "仅统计已公布的题目。席位按独立答题页计算，比例不能直接代表全班学习效果。":"记录只保留在本次课堂中，和同桌说说你的判断依据。");
  show("export",teacher&&list.length>0); show("restart",teacher);
}
function render(s,inv){
  const prev=current;
  const changed=!prev||prev.session_id!==s.session_id||prev.index!==s.index||prev.phase!==s.phase;
  if(changed){
    stopVoice();
    picked=s.mine??null;
    if(!prev||prev.session_id!==s.session_id) covered=false;
  }else if(s.version!==prev.version) picked=s.mine??null;
  current=s;
  const ended=s.phase==="ended";
  show("enter",false); show("live",!ended); show("finish",ended);
  show("invite",teacher&&(!ended||!!inv?.lan)); show("host",teacher);
  show("leave",!teacher); show("end",teacher&&!ended&&nextAction(s)!=="end");
  put("foot",teacher?"同步课堂 · 匿名席位，不记录姓名与声音":"课堂码 "+s.code+"　·　匿名作答");
  if(teacher) renderInvite(inv);
  if(ended){renderSummary(s);enableInputs();return;}
  if(changed) setProgress(s);
  show("listen",!!s.question?.audio);
  show("ballot",!teacher&&!!s.question&&s.phase!=="revealed");
  show("solution",!!s.solution);
  if(!s.question){
    put("eyebrow","已加入课堂");
    put("line","等老师发题");
    put("prompt","请保持页面打开。老师发题后，题目会自动出现。");
  }else{
    put("eyebrow",(s.phase==="waiting"?"教师预览":"第 "+(s.index+1)+" 题")+"　·　"+s.question.label);
    if(changed) lineText(s.question.line,s.solution,s.question);
    put("prompt",s.question.prompt);
    if(s.solution){
      const answer=s.question.options[s.solution.correct];
      put("myResult",teacher?"一起讲一讲":s.mine===null?"本题未作答":
        "我的选择　"+s.question.options[s.mine]+(s.mine===s.solution.correct?"　·　选对了":"　·　再想一想"));
      put("correct","参考答案　"+answer);
      put("why",s.solution.why);
      put("ask",s.solution.ask);
    }
    if(teacher) panel(s);
  }
  chart(s);
  enableInputs();
  if(changed) window.scrollTo(0,0);
}
function accept(packet) {
  const s=packet.view;
  if(session===s.session_id && ack!==null && s.seq<ack) return;
  let cursor=ack??0;
  for(const event of packet.events){
    if(event.session_id!==s.session_id) throw Error("会话已变化");
    if(event.type==="session_snapshot"){cursor=event.seq;continue;}
    if(event.seq<=cursor) continue;
    if(event.seq!==cursor+1){ack=null; throw Error("正在补齐进度");}
    cursor=event.seq;
  }
  if(cursor!==s.seq){ack=null;throw Error("等待同步");}
  const changed=!current||current.session_id!==s.session_id||current.seq!==s.seq;
  session=s.session_id; ack=s.seq;
  if(!teacher && changed) remember("ack-"+code,JSON.stringify([session,ack]));
  if(changed) render(s,packet.invite);
  else if(teacher) renderInvite(packet.invite);
}
function later(ms) {
  clearTimeout(timer);
  if(!requiresReload && (teacher||code)) timer=setTimeout(()=>queue(),ms);
}
function queue(action="poll",extra={}) {
  if(action!=="poll"&&busy) return;
  const id=cycle;
  const initial={session_id:session, index:current?.index, phase:current?.phase};
  if(action!=="poll"){busy=true;enableInputs();alertUser();}
  clearTimeout(timer);
  tasks=tasks.then(async()=>{
    if(id!==cycle || requiresReload) return;
    const ctrl=new AbortController();
    const abort=setTimeout(()=>ctrl.abort(),4200);
    const headers={"Content-Type":"application/json"};
    if (teacher) headers["X-Class-Host"]=key;
    const body={action, last_ack_seq:ack, session_id:session, ...extra};
    if(action!=="poll") Object.assign(body,initial);
    if(!teacher) Object.assign(body,{code,seat});
    let delay=700;
    try{
      const res=await fetch(teacher?"/api/teacher":"/api/seat",{
        method:"POST",headers,body:JSON.stringify(body),signal:ctrl.signal,cache:"no-store"});
      const packet=await res.json();
      if(id!==cycle)return;
      if(!res.ok) {
        if(!teacher && (res.status===410||!current)){leave(packet.error);return;}
        if(teacher && res.status===403){
          requiresReload=true;
          linkState(false,"请刷新");
        }
        alertUser(packet.error||"操作未生效，请稍后重试。");
        delay=300;
        return;
      }
      if(!connected || action!=="poll") alertUser();
      accept(packet);
      linkState(true,"已同步");
    }catch(err){
      if(id!==cycle) return;
      linkState(false,"重新连接中");
      alertUser("连接中断，已暂停提交。网络恢复后会核对最新题目和已保存的选择。");
      delay=1250;
    }finally{
      clearTimeout(abort);
      if(id===cycle){
        if(action!=="poll")busy=false;
        enableInputs();
        later(delay);
      }
    }
  });
  return tasks;
}
for(const button of $("picks").children){
  button.onclick=()=>{
    if(current?.phase!=="open"||busy||!connected) return;
    picked=Number(button.dataset.vote);
    renderChoices(current);
  };
}
$("submit").onclick=()=>queue("vote",{choice:picked,version:current.version});
$("advance").onclick=()=>{
  const action=nextAction(current);
  if(action==="lock" && !current.counts.some(Boolean) &&
      !confirm("还没有学生作答，仍要停止本题作答吗？")) return;
  queue(action);
};
$("cover").onclick=()=>{covered=!covered;chart(current);};
$("end").onclick=()=>{
  if(confirm("提前结束后只能回顾已公布的题目。确定结束本课吗？")) queue("end");
};
$("restart").onclick=()=>{
  if(confirm("新课堂将清空旧记录并关闭同网入口。需要保存统计时请先下载。继续吗？")) queue("restart");
};
$("invite").onclick=$("network").onclick=()=>{
  if(!current)return;
  $("share").showModal();
  alertUser();
  if(!invitation?.lan) queue("interfaces");
};
$("closeShare").onclick=()=>$("share").close();
$("enable").onclick=()=>queue("enable_lan",{address:$("interfaces").value});
$("disable").onclick=()=>{
  if(confirm("关闭后，同网手机将无法继续查看本课。确定关闭吗？"))queue("disable_lan");
};
$("refreshIP").onclick=()=>queue("interfaces");
$("export").onclick=()=>{
  if(!teacher || current?.phase!=="ended") return;
  const table=[["题目","题干","甲","甲票数","乙","乙票数","参考答案","收题时已加入席位","已答席位","未答席位"]];
  for(const row of current.summary){
    const n=row.counts[0]+row.counts[1];
    table.push([row.label,row.line,row.options[0],row.counts[0],row.options[1],row.counts[1],
      row.options[row.correct],row.seats,n,row.seats-n]);
  }
  const csv=table.map(line=>line.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n");
  const anchor=node("a",null);
  anchor.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));
  anchor.download="山水之间_匿名课堂统计.csv";
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),1600);
};
window.addEventListener("online",()=>later(10));
window.addEventListener("offline",()=>linkState(false,"重新连接中"));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)later(10);});
window.addEventListener("pagehide",stopVoice);
if(teacher) queue();
else if(/^#[0-9]{6}$/.test(location.hash)) enter(location.hash.slice(1));
else leave("");
