// 把麦克风与内置样本送进同一条 20 ms 单声道检测链。
class VoiceFrames extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = new Float32Array(Math.round(sampleRate * 0.02));
    this.index = 0;
  }
  process(inputs) {
    const channel = inputs[0][0];
    if (!channel) return true;
    for (const sample of channel) {
      this.samples[this.index++] = sample;
      if (this.index === this.samples.length) {
        this.port.postMessage(this.samples);
        this.index = 0;
      }
    }
    return true;
  }
}
registerProcessor('voice-frames', VoiceFrames);
