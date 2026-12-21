"use strict";
const answers = {};
const hint = $("proof").innerHTML;
let peaks = [];
function drawWave() {
  const canvas = $("waveform");
  if (!canvas.clientWidth) return;
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.clientWidth*2;
  canvas.height = 88;
  const count = Math.floor(canvas.width/9);
  const pct = Number($("seek").value)/26.41;
  for (let i=0; i<count; i++) {
    const amp = peaks[Math.floor(i*peaks.length/count)] || 0;
    const half = Math.min(40, 3+amp*82);
    ctx.fillStyle = i/count < pct ? "#a34b2e" : "#487a6c";
    ctx.fillRect(i*9,44-half,5,half*2);
  }
}
async function waveform() {
  const bytes = await (await fetch(lesson.story)).arrayBuffer();
  const ctx = new OfflineAudioContext(1, 16000, 16000);
  const buffer = await ctx.decodeAudioData(bytes);
  const samples = buffer.getChannelData(0);
  peaks = Array.from({length:160}, (_,i) => {
    const segment = samples.subarray(Math.floor(i*samples.length/160), Math.floor((i+1)*samples.length/160));
    return Math.sqrt(segment.reduce((sum,x)=>sum+x*x,0)/segment.length)*2.5;
  });
  drawWave();
}
function move(id) {
  stopEverything();
  document.querySelectorAll("main section").forEach(s => s.hidden = s.id !== id);
  document.querySelectorAll("nav button").forEach(button => {
    if (button.dataset.go === id) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  });
  if (id === "studio") state("准备就绪");
  if (id === "story") drawWave();
  window.scrollTo(0,0);
}
function feedback(id, text, correct) {
  const box = $(id);
  box.classList.toggle("error", !correct);
  box.textContent = text;
  box.hidden = false;
}
function progress() {
  $("progress").textContent = "已作答 " + Object.keys(answers).length + " / 3";
}
function select(group, button, right) {
  $(group).querySelectorAll("button").forEach(b => b.removeAttribute("data-correct"));
  button.dataset.correct = String(right);
}
function listenChoice(button) {
  const right = button.dataset.pick === "target";
  select("storyChoices", button, right);
  answers.story = right ? "把山挖平" : "把上花瓶";
  feedback("storyReply", right ?
    "“山”挡住了路，“挖平”说出了要做的事。语音识别曾听成“上花瓶”，你从故事里找到了依据。" :
    "再听“总有一天”后面的几个字。愚公一家想让门前的路发生什么变化？", right);
  $("nextStory").hidden = !right;
  progress();
}
function textBlock(tag, value, name="") {
  const node = document.createElement(tag);
  node.textContent = value;
  node.className = name;
  return node;
}
function poemChoice(button) {
  const glyph = button.dataset.pick;
  const right = glyph === "重";
  select("poemChoices", button, right);
  $("blank").textContent = glyph;
  answers.poem = glyph;
  feedback("poemReply", right ?
    "“重”读 chóng，写的是层层叠叠的山。想一想，“书包很重”的“重”又该怎么读？" :
    "“虫”也读 chóng，可它指小虫。诗人在写两岸的群山，再选一次。", right);
  $("nextPoem").hidden = !right;
  const p = lesson.record.poem;
  const box = $("proof");
  box.replaceChildren(textBlock("div","实测对照 · 同一段合成朗读","eyebrow"),
    textBlock("h3","离线听写　"+p.text),
    textBlock("div", p.transcript_pinyin,"phonetic"),
    textBlock("h3","诗句原文　"+p.reference.replace("。","")),
    textBlock("div", p.reference_lesson,"phonetic"),
    textBlock("p","原拼音库把诗中的字标为 "+p.reference_default.split(" ").at(-2)+"。课堂版按词组注音。两行读音相同，选字还要看意思。","small"));
  progress();
}
function evaluateSentence(event) {
  event.preventDefault();
  const first = $("initial").value.trim();
  const value = $("sentence").value.trim();
  if (!first || !value) {
    feedback("writeReply","请先填一个字，再写一句话。",false);
    return;
  }
  answers.write = first + " · " + value;
  progress();
  const sentence = value.replace(/\s/g,"");
  let note;
  if (first !== "山") note = "回到左边最后一个字，接龙要让两个字完全相同。";
  else if (sentence.includes("山青水秀")) note = "再看看右边的第二个字。形容山水清秀，用三点水的“清”。";
  else if (!sentence.includes("山清水秀")) note = "接龙已接对。把这四个字完整地放进句子，试试加上一处地点。";
  else if (sentence.replace(/[^\u4e00-\u9fff]/g,"").length <= 6) note = "成语写对了。谁去了哪里？看见了什么？再添一个细节。";
  feedback("writeReply", note || "接龙和成语写法都对了。请把这一句读给同桌，让对方说出你描写的景物。语境、完整性与评分需教师复核。", !note);
}
function reset() {
  stopEverything();
  for (const key of Object.keys(answers)) delete answers[key];
  document.querySelectorAll("button[data-correct]").forEach(b=>b.removeAttribute("data-correct"));
  document.querySelectorAll("details").forEach(d=>d.open = false);
  document.querySelectorAll(".reply,#nextPoem,#nextStory,#metrics").forEach(box=>box.hidden = true);
  $("sentenceForm").reset();
  $("autoRead").checked = false;
  $("proof").innerHTML = hint;
  $("blank").textContent = "□";
  $("heard").textContent = "等待一句话";
  $("phonetic").textContent = "";
  $("tip").textContent = "说一句话，看看机器写下的字是否符合你的原意。";
  $("reason").textContent = "先回听，再判断。转写差异不能直接用来给发音扣分。";
  $("elapsed").textContent = "0:00";
  $("clock").textContent = "0:00 / 0:26";
  $("seek").value = 0;
  currentTrack = "";
  player.removeAttribute("src");
  player.load();
  if (embedded) send("setComponentValue", {value:{clear:true}, dataType:"json"});
  progress();
  move("story");
}
function saveAnswers() {
  const lines = ["山水之间 · 我的练习单",
    "故事里我听见　"+(answers.story || "待回听"),
    "我选的字　"+(answers.poem || "待辨字"),
    "看图写话　"+(answers.write || "待完成"),
    "再试一次　换一处景物，用刚才的成语向朋友介绍它。",
    "记录的是最后一次选择，书面表达和发音由教师复核。"];
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([lines.join("\n")], {type:"text/plain;charset=utf-8"}));
  link.href = url;
  link.download = "山水之间_练习单.txt";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function prepare(data) {
  lesson = data;
  $("card").src = lesson.card;
  document.documentElement.style.setProperty("--scene", "url("+lesson.card+")");
  $("loading").hidden = true;
  $("story").hidden = false;
  $("engine").textContent = data.modelReady ? "本机中文识别" : "归档回放";
  $("storyEvidence").replaceChildren(
    textBlock("p","离线实测　"+lesson.record.story.text),
    textBlock("p","云端实测　"+lesson.cloudText),
    textBlock("p","只比较这段合成音频的 80 个汉字。离线差 5 字，云端差 0 字。标点未计入。","small"));
  waveform().catch(drawWave);
  drawWave();
  if (embedded) {
    const resize = () => send("setFrameHeight",{height:Math.ceil(document.querySelector(".wrap").getBoundingClientRect().height)+6});
    new ResizeObserver(resize).observe(document.querySelector(".wrap"));
    resize();
  }
}
document.querySelectorAll("button[data-go]").forEach(b=>b.onclick = ()=>move(b.dataset.go));
document.querySelectorAll("#storyChoices button").forEach(b=>b.onclick=()=>listenChoice(b));
document.querySelectorAll("#poemChoices button").forEach(b=>b.onclick=()=>poemChoice(b));
$("playStory").onclick=()=>play("story");
$("playPoem").onclick=()=>play("poem");
function playDifference(kind) {
  const span = lesson.record[kind].comparison.differences[0];
  if (!span) return play(kind,0);
  return play(kind,Math.max(0,span.from_s-.35),span.to_s+.10);
}
$("poemClip").onclick=()=>playDifference("poem");
$("replay").onclick=()=>playDifference("story");
$("seek").oninput=()=>{
  const t = Number($("seek").value);
  if (currentTrack !== "story") { stopAudio(); currentTrack="story"; player.src=lesson.story; }
  clipEnd=Infinity;
  player.currentTime=t;
  drawWave();
};
$("sentenceForm").onsubmit=evaluateSentence;
$("reset").onclick=reset;
$("save").onclick=saveAnswers;
window.addEventListener("resize",drawWave);
if (embedded) {
  window.addEventListener("message", ({data,source,origin})=>{
    if (source !== parent || origin !== parentOrigin || data.type !== "streamlit:render") return;
    if (!lesson) prepare(data.args.data);
    if (data.args.answer) receive(data.args.answer);
  });
  send("componentReady",{apiVersion:1});
} else {
  fetch("/lesson").then(res=>res.json()).then(prepare).catch(()=>{
    $("loading").textContent = "请通过本机启动命令打开课堂，单独打开 HTML 无法加载素材。";
  });
}
