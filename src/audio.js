function fillNoise(buffer, color) {
  const data = buffer.getChannelData(0);
  let last = 0;
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    if (color === 'brown') {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    } else if (color === 'pink') {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    } else {
      data[i] = white * 0.6;
    }
  }
}

function makeNoiseBuffer(ctx, color, seconds = 3) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  fillNoise(buffer, color);
  return buffer;
}

function loopSource(ctx, buffer) {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.start();
  return src;
}

export class Soundscape {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientGain = null;
    this.nodes = [];
    this.volume = 0.72;
    this.muted = false;
    this.current = 'silenzio';
    this.ready = false;
  }

  async unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0;
      this.ambientGain.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.applyVolume();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.ready = this.ctx.state === 'running';
    return this.ready;
  }

  applyVolume() {
    if (!this.master || !this.ctx) return;
    const value = this.muted ? 0 : this.volume;
    this.master.gain.setTargetAtTime(value, this.ctx.currentTime, 0.03);
  }

  setVolume(volume) {
    this.volume = Math.min(1, Math.max(0, volume));
    this.applyVolume();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.applyVolume();
  }

  stopAmbient(fade = 0.4) {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(0, now, fade / 3);
    const dying = this.nodes;
    this.nodes = [];
    window.setTimeout(() => {
      dying.forEach((node) => {
        try {
          node.stop?.();
          node.disconnect?.();
        } catch {
          /* already stopped */
        }
      });
    }, fade * 1000 + 80);
  }

  startAmbient(kind) {
    if (!this.ctx) return;
    this.stopAmbient(0.25);
    this.current = kind;
    if (kind === 'silenzio') return;

    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setValueAtTime(0.0001, now);
    this.ambientGain.gain.exponentialRampToValueAtTime(1, now + 1.1);

    if (kind === 'pioggia') this.buildRain();
    else if (kind === 'onde') this.buildOcean();
    else if (kind === 'vento') this.buildWind();
    else if (kind === 'drone') this.buildDrone();
  }

  track(node) {
    this.nodes.push(node);
    return node;
  }

  buildRain() {
    const ctx = this.ctx;
    const noise = loopSource(ctx, makeNoiseBuffer(ctx, 'white', 2.4));
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 900;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 2400;
    band.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = 0.18;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.17;
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();

    const drops = loopSource(ctx, makeNoiseBuffer(ctx, 'pink', 1.8));
    const dropFilter = ctx.createBiquadFilter();
    dropFilter.type = 'bandpass';
    dropFilter.frequency.value = 4200;
    dropFilter.Q.value = 1.4;
    const dropGain = ctx.createGain();
    dropGain.gain.value = 0.05;
    const dropLfo = ctx.createOscillator();
    const dropLfoGain = ctx.createGain();
    dropLfo.frequency.value = 2.4;
    dropLfoGain.gain.value = 0.03;
    dropLfo.connect(dropLfoGain);
    dropLfoGain.connect(dropGain.gain);
    dropLfo.start();

    noise.connect(high);
    high.connect(band);
    band.connect(gain);
    gain.connect(this.ambientGain);

    drops.connect(dropFilter);
    dropFilter.connect(dropGain);
    dropGain.connect(this.ambientGain);

    this.track(noise);
    this.track(drops);
    this.track(lfo);
    this.track(dropLfo);
  }

  buildOcean() {
    const ctx = this.ctx;
    const noise = loopSource(ctx, makeNoiseBuffer(ctx, 'brown', 4));
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    filter.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.value = 0.22;

    const wave = ctx.createOscillator();
    const waveGain = ctx.createGain();
    wave.frequency.value = 0.08;
    waveGain.gain.value = 0.14;
    wave.connect(waveGain);
    waveGain.connect(gain.gain);
    wave.start();

    const filterLfo = ctx.createOscillator();
    const filterDepth = ctx.createGain();
    filterLfo.frequency.value = 0.08;
    filterDepth.gain.value = 180;
    filterLfo.connect(filterDepth);
    filterDepth.connect(filter.frequency);
    filterLfo.start();

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);

    this.track(noise);
    this.track(wave);
    this.track(filterLfo);
  }

  buildWind() {
    const ctx = this.ctx;
    const noise = loopSource(ctx, makeNoiseBuffer(ctx, 'pink', 3.2));
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.55;
    const gain = ctx.createGain();
    gain.gain.value = 0.2;

    const sweep = ctx.createOscillator();
    const sweepDepth = ctx.createGain();
    sweep.frequency.value = 0.045;
    sweepDepth.gain.value = 220;
    sweep.connect(sweepDepth);
    sweepDepth.connect(filter.frequency);
    sweep.start();

    const swell = ctx.createOscillator();
    const swellDepth = ctx.createGain();
    swell.frequency.value = 0.07;
    swellDepth.gain.value = 0.07;
    swell.connect(swellDepth);
    swellDepth.connect(gain.gain);
    swell.start();

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);

    this.track(noise);
    this.track(sweep);
    this.track(swell);
  }

  buildDrone() {
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 740;
    const mix = ctx.createGain();
    mix.gain.value = 0.12;
    filter.connect(mix);
    mix.connect(this.ambientGain);

    [110, 164.81, 220, 277.18, 329.63].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = index === 0 ? 0.7 : 0.28 / index;
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = 0.03 + index * 0.011;
      depth.gain.value = 1.4 + index * 0.3;
      lfo.connect(depth);
      depth.connect(osc.detune);
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      lfo.start();
      this.track(osc);
      this.track(lfo);
    });
  }

  chime() {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const partials = [
      { freq: 528, gain: 0.09, decay: 3.2 },
      { freq: 792, gain: 0.045, decay: 2.6 },
      { freq: 1056, gain: 0.03, decay: 2.1 },
      { freq: 1584, gain: 0.016, decay: 1.6 },
    ];
    partials.forEach((partial) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(partial.freq, now);
      osc.frequency.exponentialRampToValueAtTime(partial.freq * 0.997, now + partial.decay);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(partial.gain, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + partial.decay);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + partial.decay + 0.05);
    });
  }

  async pause() {
    if (this.ctx && this.ctx.state === 'running') {
      await this.ctx.suspend();
    }
  }

  async resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  halt() {
    this.stopAmbient(0.3);
  }
}
