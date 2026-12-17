import { wrap } from "../generation/repeat";
import { Portal } from "../portals/portal";
import { Vector3 } from "three";
import { Menu, $, toast } from "../ui/menu";
import { Player } from "../player/controller";
import { cfg, restore, tr, write, type Run } from "../save/state";
import { Display } from "../rendering/render";
import { loadAssets } from "../materials/surfaces";
import { Sound } from "../audio/sound";
import { names } from "../generation/layout";
import { createWorld } from "../levels";
import { crossing } from "../portals/gate";
import { dateLabel, shoot } from "../photography/album";
import type { World } from "../world/world";

export class Game {
  menu = new Menu(
    (id) => this.launch(id),
    () => this.settings(),
  );
  screen?: Display;
  player = new Player();
  portal = new Portal();
  sound = new Sound();
  world?: World;
  playing = false;
  loading = false;
  visited = new Set(restore()?.visited);
  assets?: Promise<void>;
  last = 0;
  frames = 0;
  elapsed = 0;
  quality = "";
  touch = matchMedia("(pointer:coarse)").matches;
  frame = 0;
  pendingPhoto = false;
  debug = false;
  constructor() {
    this.bind();
    addEventListener("pagehide", () => this.save());
    addEventListener("resize", () => {
      this.screen?.resize();
      if (!this.playing && this.world) this.screen?.draw(this.world);
    });
  }
  settings() {
    this.sound.volume(!this.playing);
    this.screen?.resize();
    if (this.menu.paused && this.world) this.screen?.draw(this.world);
  }
  save() {
    const w = this.world,
      p = this.player;
    if (!w) return;
    const state: Run = {
      id: w.id,
      seed: w.seed,
      x: p.pos.x,
      y: p.pos.y,
      z: p.pos.z,
      yaw: p.yaw,
      pitch: p.pitch,
      visited: [...this.visited],
      dark: w.power.value < 1,
      open: w.gates.flatMap((g, i) => (g.open ? [i] : [])),
    };
    write("run", state);
  }
  async launch(id: number) {
    if (this.loading || this.playing) return;
    this.loading = true;
    try {
      this.sound.start();
      this.screen ??= new Display();
      if (id !== -1) {
        this.portal.release();
        this.screen.flash.intensity = 0;
        this.screen.vintage = false;
        this.screen.resize();
        document.querySelector("time")!.textContent = "";
      }
      if (!this.touch) this.lock();
      const state = id === -1 ? restore() : null;
      const canResume =
        id === -1 &&
        this.world &&
        this.quality === [cfg.quality, cfg.shadows].join();
      if (!canResume) {
        toast(tr("Загрузка…", "Loading…"));
        this.assets ??= loadAssets();
        await this.assets;
        this.enter(
          state?.id ?? Math.max(0, id),
          state?.seed ?? Math.floor(Math.random() * 1e8),
          state,
        );
      }
      this.playing = true;
      this.menu.hide();
      $("hud").hidden = false;
      $("touch").hidden = !this.touch;
      this.sound.volume();
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
      toast(
        names[this.world!.id][cfg.lang] +
          "   ·   " +
          tr(
            this.touch ? "Ⅱ  Пауза" : "Esc  Пауза",
            this.touch ? "Ⅱ  Pause" : "Esc  Pause",
          ),
      );
    } catch (err) {
      console.error(err);
      this.assets = undefined;
      document.exitPointerLock?.();
      toast(
        tr(
          "Не удалось запустить 3D. Проверьте WebGL 2 и подключение.",
          "Unable to load 3D. Check WebGL 2 and your connection.",
        ),
      );
    } finally {
      this.loading = false;
    }
  }
  enter(id: number, seed: number, state: Run | null = null) {
    const s = this.screen!;
    const next =
      (state ? undefined : this.portal.take(id)) ?? createWorld(id, seed);
    this.portal.release();
    this.world?.dispose();
    this.world = next;
    this.quality = [cfg.quality, cfg.shadows].join();
    next.scene.add(s.camera);
    s.renderer.shadowMap.needsUpdate = true;
    const p = (this.player = new Player());
    p.pos.set(...next.spawn);
    p.yaw = next.yaw;
    p.pitch = id === 3 ? 0.135 : -0.055;
    if (state) {
      p.pos.set(state.x, state.y, state.z);
      p.yaw = state.yaw;
      p.pitch = state.pitch;
      next.setDark(state.dark);
      state.open.forEach((i) => next.gates[i]?.toggle());
      next.updates.forEach((f) => f(0, 1));
    }
    this.visited.add(id);
    this.sound.enter(next);
    this.save();
  }
  pause() {
    if (!this.playing) return;
    cancelAnimationFrame(this.frame);
    this.playing = false;
    this.save();
    this.sound.volume(true);
    this.player.keys.clear();
    this.player.stick = { x: 0, z: 0 };
    this.menu.paused = true;
    this.menu.show();
    $("hud").hidden = true;
    $("touch").hidden = true;
    document.querySelector("pre")!.hidden = true;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  lock() {
    try {
      this.screen!.renderer.domElement.requestPointerLock?.()?.catch(() => {});
    } catch {}
  }
  action() {
    const s = this.screen!,
      w = this.world!,
      dir = s.camera.getWorldDirection(new Vector3());
    let best = 0.62,
      chosen: World["actions"][number] | undefined;
    for (const a of w.actions) {
      const d = a.at.clone().sub(s.camera.position);
      const range = d.length();
      const score = d.normalize().dot(dir) - 0.068 * range;
      if (range < 2.45 && score > best) {
        best = score;
        chosen = a;
      }
    }
    return chosen;
  }
  command(code: string) {
    const s = this.screen!;
    if (code === "KeyF") s.flash.intensity = s.flash.intensity ? 0 : 46;
    if (code === "KeyE") {
      const act = this.action();
      if (act) {
        const p = this.player.pos;
        if (
          this.world?.gates.some(
            (g) => g.open && Math.abs(p.x - g.x) < 0.84 && p.z <= g.z + 0.37,
          )
        )
          return;
        act.use();
        this.sound.door();
      }
    }
    if (code === "KeyP") this.pendingPhoto = true;
    if (code === "KeyV") {
      s.vintage = !s.vintage;
      s.resize();
      document.querySelector("time")!.textContent = s.vintage
        ? dateLabel()
        : "";
      toast(
        s.vintage
          ? tr("Камера 4:3  ·  P — снимок", "Camera 4:3  ·  P to capture")
          : tr("Камера выключена", "Camera off"),
      );
    }
    if (code === "F3") this.debug = !this.debug;
    if (code === "Escape") this.pause();
  }
  tick = (now: number) => {
    if (!this.playing) return;
    const dt = Math.max(0.001, Math.min(0.075, (now - this.last) / 1000));
    this.last = now;
    const w = this.world!,
      s = this.screen!,
      p = this.player;
    w.time.value += dt;
    w.updates.forEach((f) => f(w.time.value, dt));
    w.upper = p.pos.y > 3.64;
    p.update(dt, w.boxes, w.ground, w.water, () => this.sound.step(w, p.wet));
    wrap(w, p.pos);
    p.camera(s.camera);
    const to = crossing(w.gates, p.pos.x, p.pos.y, p.pos.z);
    if (to !== undefined) {
      const origin = w.gates.find((g) => g.to === to)!;
      this.enter(to, w.seed);
      const dest = this.world!;
      const offset = new Vector3(
        p.pos.x - origin.x,
        0,
        p.pos.z - origin.z + 1.22,
      ).applyAxisAngle(new Vector3(0, 1, 0), dest.yaw);
      this.player.pos.add(offset);
      this.player.yaw += p.yaw;
      this.player.pitch = p.pitch;
      this.player.keys = p.keys;
      this.player.stick = p.stick;
      this.player.vel
        .copy(p.vel)
        .applyAxisAngle(new Vector3(0, 1, 0), dest.yaw);
      this.save();
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    this.portal.update(w, p, s, dt);
    this.sound.update(w, p, dt);
    const action = this.action();
    $("hint").textContent = action ? "E  ·  " + action.label() : "";
    s.draw(w);
    if (this.pendingPhoto) {
      this.pendingPhoto = false;
      this.sound.click();
      shoot(s.renderer.domElement, w.id, s.vintage)
        .then(() => toast(tr("Снимок в альбоме", "Photo saved")))
        .catch(() => toast(tr("Нет доступа к альбому", "Album unavailable")));
    }
    this.frames++;
    if (now - this.elapsed > 1000) {
      const pre = document.querySelector("pre")!,
        stats = s.renderer.info.render;
      pre.hidden = !this.debug;
      if (this.debug)
        pre.textContent =
          Math.round((1000 * this.frames) / (now - this.elapsed)) +
          " FPS · " +
          stats.calls +
          " calls · " +
          stats.triangles +
          " tris\n" +
          names[w.id][cfg.lang] +
          " · seed " +
          w.seed;
      this.frames = 0;
      this.elapsed = now;
      this.save();
    }
    this.frame = requestAnimationFrame(this.tick);
  };
  bind() {
    document.addEventListener("pointerlockchange", () => {
      if (!document.pointerLockElement && this.playing) this.pause();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.pause();
    });
    window.addEventListener("blur", () => this.player.keys.clear());
    document.addEventListener("keydown", (e) => {
      if (!this.playing) {
        if (this.loading || e.repeat) return;
        if (e.code === "Escape") {
          if (this.menu.page) this.menu.show();
          else if (this.menu.paused) this.launch(-1);
        } else this.menu.key(e.code);
        return;
      }
      if (
        ["Space", "F3", "ControlLeft", "ControlRight"].includes(e.code) ||
        e.ctrlKey
      )
        e.preventDefault();
      this.player.keys.add(e.code);
      if (!e.repeat) this.command(e.code);
    });
    document.addEventListener("keyup", (e) => this.player.keys.delete(e.code));
    document.addEventListener("mousemove", (e) => {
      if (this.playing && (document.pointerLockElement || e.buttons & 1))
        this.player.look(e.movementX, e.movementY);
    });
    $("view").addEventListener("click", () => {
      if (!this.touch && this.playing && !document.pointerLockElement)
        this.lock();
    });
    const fingers = new Map<number, { x: number; y: number; move: boolean }>();
    const view = $("view");
    view.onpointerdown = (e) => {
      if (!this.playing || e.pointerType !== "touch") return;
      view.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        move: e.clientX < innerWidth * 0.45,
      });
    };
    view.onpointermove = (e) => {
      const a = fingers.get(e.pointerId);
      if (!a) return;
      if (a.move)
        this.player.stick = {
          x: (e.clientX - a.x) / 46,
          z: (e.clientY - a.y) / 46,
        };
      else {
        this.player.look((e.clientX - a.x) * 2.1, (e.clientY - a.y) * 2.1);
        a.x = e.clientX;
        a.y = e.clientY;
      }
    };
    view.onpointerup = view.onpointercancel = (e) => {
      if (fingers.get(e.pointerId)?.move) this.player.stick = { x: 0, z: 0 };
      fingers.delete(e.pointerId);
    };
    for (const [code, label] of Object.entries({
      Escape: "Ⅱ",
      KeyV: "4:3",
      KeyP: "P",
      KeyF: "F",
      Space: "↑",
      KeyE: "E",
    })) {
      const b = document.createElement("button");
      b.textContent = label;
      b.onpointerdown = () => {
        this.command(code);
        if (code === "Space") this.player.keys.add(code);
      };
      $("touch").append(b);
    }
  }
}
