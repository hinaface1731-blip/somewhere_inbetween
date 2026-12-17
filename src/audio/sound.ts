import { cfg } from "../save/state";
import type { World } from "../world/world";
import type { Player } from "../player/controller";
type Pos = [number, number, number];
export class Sound {
  private ctx?: AudioContext;
  private env!: GainNode;
  private feet!: GainNode;
  private echo!: ConvolverNode;
  private loops: AudioScheduledSourceNode[] = [];
  private noise!: AudioBuffer;
  private elapsed = 0;
  private next = 1;
  start() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.env = c.createGain();
      this.feet = c.createGain();
      this.env.connect(c.destination);
      this.feet.connect(c.destination);
      this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    this.ctx.resume().catch(() => {});
    this.volume();
  }
  volume(pause = false) {
    const c = this.ctx;
    if (!c) return;
    const factor = cfg.mute || pause ? 0 : 1;
    this.env.gain.setTargetAtTime(cfg.ambience * factor, c.currentTime, 0.065);
    this.feet.gain.setTargetAtTime(cfg.steps * factor, c.currentTime, 0.065);
  }
  enter(w: World) {
    const c = this.ctx;
    if (!c) return;
    for (const s of this.loops) s.stop();
    this.loops = [];
    this.elapsed = 0;
    this.next = 2;
    this.echo?.disconnect();
    const echo = (this.echo = c.createConvolver());
    const len = Math.floor(
      c.sampleRate * (w.id === 2 ? 3.5 : w.weather === "outside" ? 0.24 : 1.55),
    );
    const impulse = c.createBuffer(2, len, c.sampleRate);
    for (let j = 0; j < 2; j++) {
      const a = impulse.getChannelData(j);
      for (let i = 0; i < len; i++)
        a[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    }
    echo.buffer = impulse;
    const mix = c.createGain();
    mix.gain.value = w.id === 2 ? 0.75 : 0.22;
    echo.connect(mix).connect(this.env);
    if (w.weather !== "outside") {
      this.play(50, 0.032, 0);
      this.play(-430, 0.062, 0);
    }
    for (const [kind, x, y, z] of w.sounds) {
      const p: Pos = [x, y, z];
      if (kind === "buzz") {
        this.play(100, 0.053, 0, p);
        this.play(201, 0.013, 0, p);
      }
      if (kind === "wind") {
        this.play(-265, 0.27, 0);
        this.play(-2500, 0.05, 0, p);
      }
      if (kind === "road") this.play(-170, 0.37, 0, p);
      if (kind === "motor") {
        this.play(72, 0.07, 0, p);
        this.play(-640, 0.28, 0, p);
      }
      if (kind === "water") this.play(-4600, 0.124, 0, p);
    }
  }
  private play(
    freq: number,
    vol: number,
    duration: number,
    pos?: Pos,
    delay = 0,
    end?: number,
    foot = false,
  ) {
    const c = this.ctx;
    if (!c) return;
    const bus = foot ? this.feet : this.env;
    const amp = c.createGain(),
      t = c.currentTime + delay;
    let source: AudioScheduledSourceNode;
    if (freq < 0) {
      const s = c.createBufferSource();
      s.buffer = this.noise;
      s.loop = true;
      const filter = c.createBiquadFilter();
      filter.frequency.value = -freq;
      s.connect(filter).connect(amp);
      source = s;
    } else {
      const s = c.createOscillator();
      s.frequency.value = freq;
      if (end) s.frequency.exponentialRampToValueAtTime(end, t + duration);
      s.connect(amp);
      source = s;
    }
    if (pos) {
      const p = c.createPanner();
      p.refDistance = 2.7;
      p.rolloffFactor = 0.88;
      p.setPosition(...pos);
      amp.connect(p).connect(bus);
    } else amp.connect(bus);
    amp.gain.value = vol;
    if (duration) {
      amp.connect(this.echo);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(vol, t + 0.014);
      amp.gain.exponentialRampToValueAtTime(0.00005, t + duration);
      source.start(t);
      source.stop(t + duration + 0.01);
    } else {
      this.loops.push(source);
      source.start();
    }
  }
  step(w: World, wet: boolean) {
    const f = wet
      ? 5400
      : { carpet: 540, stone: 2350, asphalt: 1610, wood: 910 }[w.foot] || 1200;
    this.play(
      -f * (0.92 + Math.random() * 0.23),
      0.34,
      wet ? 0.43 : 0.19,
      undefined,
      0,
      undefined,
      true,
    );
    this.play(
      wet ? 240 : 108,
      0.136,
      0.145,
      undefined,
      0,
      wet ? 610 : 45,
      true,
    );
    if (wet) this.play(-2300, 0.26, 0.29, undefined, 0.074, undefined, true);
  }
  door() {
    this.play(223, 0.047, 0.55, undefined, 0, 111);
    this.play(-720, 0.46, 0.21);
  }
  click() {
    this.play(-2800, 0.24, 0.086);
  }
  update(w: World, p: Player, dt: number) {
    const c = this.ctx;
    if (!c) return;
    const l = c.listener;
    l.setPosition(p.pos.x, p.pos.y + p.eye, p.pos.z);
    l.setOrientation(-Math.sin(p.yaw), 0, -Math.cos(p.yaw), 0, 1, 0);
    this.elapsed += dt;
    if (this.elapsed < this.next) return;
    this.next = this.elapsed + 4 + Math.random() * 9;
    for (const [kind, x, y, z] of w.sounds) {
      const at: Pos = [x, y, z];
      if (kind === "drop") this.play(620, 0.126, 0.31, at, 0, 1990);
      if (kind === "bell" && Math.random() < 0.38) {
        for (let i = 0; i < 8; i++)
          this.play(1440 + (i % 2) * 370, 0.053, 0.41, at, i * 0.12);
      }
      if (kind === "music" && Math.random() < 0.64)
        [392, 493, 587, 493, 440, 392, 330, 294].forEach((v, i) =>
          this.play(v, 0.037, 0.95, at, i * 0.52),
        );
    }
  }
}
