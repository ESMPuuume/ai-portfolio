"use strict";
const $ = (id) => document.getElementById(id);
const player = $("player");
let lesson = null;
let currentTrack = "";
let context;
let clipEnd = Infinity;
let capture = null;
let pending = null;
let playbackId = 0;
const embedded = window.parent !== window;
const parentOrigin = document.referrer ? new URL(document.referrer).origin : location.origin;
function send(type, fields = {}) {
  if (embedded) window.parent.postMessage({isStreamlitMessage:true, type:"streamlit:"+type, ...fields}, parentOrigin);
}
function tell(message) {
  $("status").textContent = message;
}
function state(message) {
  $("state").textContent = message;
}
function formatTime(value) {
  const seconds = Math.max(0, Math.floor(value));
  return Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2, "0");
}
function renderPlayState() {
  const playing = !player.paused;
  $("playStory").textContent = playing && currentTrack === "story" ? "Ⅱ　暂停" : "▶　听故事";
  $("playPoem").textContent = playing && currentTrack === "poem" ? "Ⅱ　暂停" : "▶　听诗句";
  if (currentTrack === "coach") {
    $("coach").textContent = playing ? "■　停止点评" : "▶　朗读点评";
    if (!capture && !pending) state(playing ? "正在朗读点评" : "朗读已停止");
  }
}
player.addEventListener("play", renderPlayState);
player.addEventListener("pause", renderPlayState);
player.addEventListener("timeupdate", () => {
  if (currentTrack === "story") {
    $("seek").value = player.currentTime;
    $("clock").textContent = formatTime(player.currentTime) + " / 0:26";
    drawWave();
  }
  if (["coach","askIdiom","askPoem"].includes(currentTrack)) {
    $("elapsed").textContent = formatTime(player.currentTime);
    $("meterBar").style.width = (100 * player.currentTime / (player.duration || 18))+"%";
  }
  if (player.currentTime >= clipEnd) {
    player.pause();
    clipEnd = Infinity;
  }
});
player.addEventListener("ended", () => {
  if (!capture && !pending && currentTrack === "coach") state("朗读结束");
});
function stopAudio() {
  ++playbackId;
  player.pause();
  clipEnd = Infinity;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  renderPlayState();
}
async function play(track, start = null, end = Infinity) {
  const same = track === currentTrack;
  const pause = same && !player.paused && start === null;
  stopAudio();
  if (pause) return;
  if (!same) {
    player.src = lesson[track];
    currentTrack = track;
  }
  const id = playbackId;
  clipEnd = end;
  if (start !== null) player.currentTime = start;
  else if (player.ended || track === "coach") player.currentTime = 0;
  try {
    await player.play();
    if (id === playbackId) renderPlayState();
  } catch (error) {
    if (id === playbackId) tell("播放受限，请点击朗读重试。");
  }
}
function release(c) {
  clearTimeout(c.timeout);
  if (c.stream) c.stream.getTracks().forEach(track => track.stop());
  if (c.source) c.source.disconnect();
  if (c.processor) {
    c.processor.port.onmessage = null;
    c.processor.disconnect();
  }
  if (c.sink) c.sink.disconnect();
  if (capture === c) capture = null;
  $("mic").textContent = "打开麦克风";
}
function abortResponses() {
  if (pending) {
    clearTimeout(pending.timeout);
    pending.controller.abort();
    pending = null;
  }
}
function stopEverything() {
  if (capture) release(capture);
  abortResponses();
  stopAudio();
  state("已停止");
  $("meterBar").style.width = "0%";
  tell("");
}
function raw64(frames) {
  const count = frames.reduce((n, frame) => n+frame.length, 0);
  const samples = new Int16Array(count);
  let i = 0;
  for (const frame of frames) {
    for (const sample of frame) samples[i++] = Math.max(-32768, Math.min(32767, Math.round(sample*32767)));
  }
  const bytes = new Uint8Array(samples.buffer);
  let binary = "";
  for (let pos=0; pos<bytes.length; pos+=16384) {
    binary += String.fromCharCode(...bytes.subarray(pos, pos+16384));
  }
  return btoa(binary);
}
function receive(answer) {
  if (!pending || !answer || answer.id !== pending.id) return;
  const task = pending;
  pending = null;
  clearTimeout(task.timeout);
  if (embedded) send("setComponentValue", {value:{clear:true}, dataType:"json"});
  if (answer.error) {
    state("请再试一次");
    tell(answer.error);
    return;
  }
  $("heard").textContent = answer.text;
  $("phonetic").textContent = answer.pinyin;
  $("tip").textContent = answer.reference
    ? "参考句　" + answer.reference + "　" + answer.targetPinyin
    : "把转写和刚才想说的话对照一下。有没有听对了音、却写错了字的地方？";
  $("reason").textContent = answer.kind === "poem"
    ? "“重”在这里表示层叠。识别器写了哪个字？先看原诗，再判读音。"
    : "这份转写供回听核对。评分与发音诊断需教师复核。";
  $("metrics").hidden = false;
  $("asrTime").textContent = answer.asrMs+" ms";
  $("bargeTime").textContent = task.bargeMs === null ? "本轮未打断" : task.bargeMs+" ms";
  $("roundTime").textContent = Math.round(performance.now()-task.start)+" ms";
  $("livePanel").dataset.round = task.id;
  $("livePanel").dataset.kind = answer.kind;
  if ($("autoRead").checked) {
    if (answer.text.includes("山清水秀")) play("askIdiom", 0);
    else if (answer.text.includes("轻舟") || answer.kind === "poem") play("askPoem", 0);
  }
  state(task.bargeMs === null ? "已收到转写" : "已打断，收到新转写");
  tell(answer.kind === "mic" ? "本机麦克风输入 · Vosk 识别 → 课堂拼音" : "本机合成样本 · 实时 VAD → Vosk 识别 → 课堂拼音");
}
async function finish(c) {
  if (capture !== c) return;
  release(c);
  if (!c.started) {
    state("未检测到说话声");
    tell("请确认麦克风权限和输入音量后重试。");
    return;
  }
  const task = {id:crypto.randomUUID(), start:performance.now(), controller:new AbortController(), bargeMs:c.bargeMs};
  pending = task;
  task.timeout = setTimeout(() => {
    if (pending === task) {
      abortResponses();
      state("本轮超时");
      tell("可点击示范音重新开始。");
    }
  }, 25000);
  state("本地识别与注音中…");
  const event = {id:task.id, kind:c.kind, pcm:raw64(c.frames)};
  try {
    if (embedded) send("setComponentValue", {value:event, dataType:"json"});
    else {
      const res = await fetch("/listen", {method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify(event), signal:task.controller.signal});
      if (!res.ok) throw Error("response");
      receive(await res.json());
    }
  } catch (error) {
    if (pending === task) receive({id:task.id, error:"请确认本机服务仍在运行。"});
  }
}
function onFrame(c, frame) {
  if (capture !== c) return;
  const rms = Math.sqrt(frame.reduce((sum,x)=>sum+x*x,0)/frame.length);
  const voiced = rms > 0.013;
  if (!c.started) {
    if (voiced && !c.loud) c.edge = performance.now();
    c.loud = voiced ? c.loud+1 : 0;
    c.frames.push(frame);
    if (c.frames.length>10) c.frames.shift();
    if (c.loud>=3) {
      c.started = true;
      if (!player.paused) {
        stopAudio();
        c.bargeMs = Math.round((performance.now()-c.edge)*10)/10;
      }
      state(c.bargeMs === null ? "听到声音，正在收音" : "已打断，正在听新一句");
    }
  } else {
    c.frames.push(frame);
    c.quiet = voiced ? 0 : c.quiet+1;
    if (c.quiet>=23 || c.frames.length>=590) finish(c);
  }
}
async function startCapture(kind) {
  if (!lesson.modelReady) return tell("需先安装离线模型。前三页可直接使用。");
  if (capture) {
    if (capture.kind === "mic" && kind === "mic") return finish(capture);
    release(capture);
  }
  abortResponses();
  const c = {kind, frames:[], started:false, loud:0, quiet:0, bargeMs:null};
  capture = c;
  $("metrics").hidden = true;
  $("heard").textContent = "正在听…";
  $("phonetic").textContent = "";
  $("tip").textContent = "";
  tell(kind === "mic" ? "请在耳机中听讲解，以免扬声器回声触发打断。" : "正在输入本机合成的示范音。");
  state("等待声音");
  try {
    if (!context) {
      context = new AudioContext({sampleRate:16000});
      await context.audioWorklet.addModule("capture.js");
    }
    await context.resume();
    if (capture !== c) return;
    if (kind === "mic") {
      $("mic").textContent = "结束收音";
      const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
      if (capture !== c) {
        stream.getTracks().forEach(t=>t.stop());
        return;
      }
      c.stream = stream;
      c.source = context.createMediaStreamSource(stream);
    } else {
      const bytes = await (await fetch(lesson[kind])).arrayBuffer();
      const audio = await context.decodeAudioData(bytes);
      if (capture !== c) return;
      c.source = context.createBufferSource();
      c.source.buffer = audio;
      c.source.onended = () => finish(c);
    }
    c.processor = new AudioWorkletNode(context, "voice-frames");
    c.processor.port.onmessage = e => onFrame(c,e.data);
    c.sink = context.createGain();
    c.sink.gain.value = 0;
    c.source.connect(c.processor).connect(c.sink).connect(context.destination);
    c.timeout = setTimeout(()=>finish(c),12000);
    if (kind !== "mic") c.source.start();
  } catch (error) {
    if (capture !== c) return;
    release(c);
    state("收音未开启");
    tell("请允许本机麦克风，或直接使用示范音。在 Chrome 或 Edge 的本机地址打开。");
  }
}
$("coach").onclick = () => play("coach");
$("stop").onclick = stopEverything;
$("barge").onclick = () => startCapture("idiom");
$("testPoem").onclick = () => startCapture("poem");
$("mic").onclick = () => startCapture("mic");
window.addEventListener("pagehide", stopEverything);
