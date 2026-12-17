import { Vector3, PerspectiveCamera } from "three";
import { cfg } from "../save/state";
export type Rect = {
  x: number;
  z: number;
  w: number;
  d: number;
  lo: number;
  hi: number;
  disabled?: boolean;
};
export type Ground = (x: number, z: number) => number;
export const inside = (x: number, z: number, b: Rect, r = 0) =>
  Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r;
export class Player {
  pos = new Vector3();
  vel = new Vector3();
  keys = new Set<string>();
  yaw = 0;
  pitch = 0;
  eye = 1.61;
  stride = 0;
  bob = 0;
  wet = false;
  crouch = false;
  stick = { x: 0, z: 0 };
  look(dx: number, dy: number) {
    this.yaw -= dx * 0.002 * cfg.sensitivity;
    this.pitch = Math.max(
      -1.51,
      Math.min(1.51, this.pitch - dy * 0.002 * cfg.sensitivity),
    );
  }
  update(
    dt: number,
    boxes: Rect[],
    floor: Ground,
    water: number,
    step: () => void,
  ) {
    const { pos: p, vel: v, keys: k } = this;
    const down = (key: string) => Number(k.has(key));
    this.crouch =
      !!(down("ControlLeft") || down("ControlRight") || down("KeyC")) ||
      boxes.some(
        (b) =>
          !b.disabled &&
          inside(p.x, p.z, b, 0.25) &&
          b.lo >= p.y + 1 &&
          b.lo < p.y + 1.8,
      );
    this.eye += ((this.crouch ? 1 : 1.61) - this.eye) * Math.min(1, 12 * dt);
    this.wet = p.y < water;
    const speed =
      (this.crouch
        ? 1.55
        : down("ShiftLeft") || down("ShiftRight")
          ? 5
          : 2.75) * (this.wet ? 0.52 : 1);
    let x = down("KeyD") - down("KeyA") + this.stick.x,
      z = down("KeyS") - down("KeyW") + this.stick.z;
    const m = speed / Math.max(1, Math.hypot(x, z)),
      cs = Math.cos(this.yaw),
      sn = Math.sin(this.yaw),
      a = 1 - Math.exp(-13 * dt);
    v.x += ((x * cs + z * sn) * m - v.x) * a;
    v.z += ((z * cs - x * sn) * m - v.z) * a;
    let dist = 0;
    const count = Math.ceil(dt / 0.009);
    for (let i = 0; i < count; i++) {
      const h = dt / count,
        head = p.y + (this.crouch ? 1.14 : 1.78);
      for (const axis of ["x", "z"] as const) {
        const delta = v[axis] * h;
        p[axis] += delta;
        if (
          floor(p.x, p.z) > p.y + 0.26 ||
          boxes.some(
            (b) =>
              !b.disabled &&
              b.lo < head &&
              b.hi > p.y + 0.02 &&
              inside(p.x, p.z, b, 0.26),
          )
        ) {
          p[axis] -= delta;
          v[axis] = 0;
        } else dist += Math.abs(delta);
      }
      let ground = floor(p.x, p.z);
      for (const b of boxes) {
        if (!b.disabled && inside(p.x, p.z, b, 0.26) && b.hi <= p.y + 0.02)
          ground = Math.max(ground, b.hi);
      }
      if (k.has("Space") && p.y <= ground + 0.02 && !this.crouch) {
        v.y = 4.5;
        k.delete("Space");
      }
      v.y -= 13 * h;
      for (const b of boxes)
        if (
          !b.disabled &&
          inside(p.x, p.z, b, 0.26) &&
          b.lo >= head &&
          b.lo < head + v.y * h
        )
          v.y = 0;
      p.y += v.y * h;
      if (p.y <= ground) {
        p.y = ground;
        v.y = 0;
      }
    }
    if (p.y <= floor(p.x, p.z) + 0.01) {
      this.stride += dist / (this.wet ? 0.68 : 1);
      if (this.stride > 1.02) {
        this.stride = 0;
        step();
      }
    }
    this.bob +=
      ((cfg.bob && dist > 0.0001 ? 0.022 * Math.sin(this.stride * 6.16) : 0) -
        this.bob) *
      Math.min(1, dt * 22);
  }
  camera(cam: PerspectiveCamera) {
    cam.rotation.set(this.pitch, this.yaw, 0, "YXZ");
    cam.position.copy(this.pos);
    cam.position.y += this.eye + this.bob;
  }
}
