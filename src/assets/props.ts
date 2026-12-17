import * as T from "three";
import { World, type Finish } from "../world/world";
import { bench } from "../materials/surfaces";
export const steel = "metal:#d6d3c7";
export const wood = "wood:#efca94";
export const plaster = "paint:#f4ead5";
export function shell(
  w: World,
  width: number,
  depth: number,
  h: number,
  wall = plaster,
  floor = "lino",
  ceiling = "ceiling",
) {
  w.box(0, -0.12, 0, width, 0.24, depth, floor);
  w.box(0, h + 0.1, 0, width, 0.2, depth, ceiling);
  for (const s of [-1, 1]) w.wall((s * width) / 2, 0, 0.32, depth, h, wall);
  w.wall(0, depth / 2, width, 0.3, h, wall);
}
export function lamp(w: World, x: number, z: number, h = 3.15, on = true) {
  w.box(x, h - 0.043, z, 1.26, 0.085, 0.64, "#acaa99");
  const light = new T.Mesh(
    new T.BoxGeometry(1.15, 0.036, 0.54),
    w.glow("#fffcd9", 3),
  );
  light.position.set(x, h - 0.1, z);
  if (on) {
    w.lamps.add(light);
    w.stamp(x, z, 4.4, "rgba(255,251,198,.94)");
  }
  for (const s of [-1, 0, 1])
    w.box(x + s * 0.29, h - 0.126, z, 0.018, 0.02, 0.56, "#b3b19a");
}
export function seat(w: World, x: number, z: number, angle = 0) {
  const obj = bench.clone();
  obj.traverse((o) => {
    o.userData.shared = true;
    o.castShadow = true;
  });
  const bounds = new T.Box3().setFromObject(obj),
    s = 1.82 / (bounds.max.x - bounds.min.x);
  obj.scale.setScalar(s);
  obj.position.set(x, -bounds.min.y * s, z);
  obj.rotation.y = angle;
  w.scene.add(obj);
  const side = Math.abs(Math.sin(angle)) > 0.5;
  w.block(x, z, side ? 0.7 : 2.1, side ? 2.1 : 0.7, 0, 1);
  w.shade(x, z, side ? 0.74 : 2.1, side ? 2.1 : 0.74);
}
export function desk(w: World, x: number, z: number, width = 1.5, y = 0) {
  w.wall(x, z, width, 0.72, 0.07, wood, y + 0.72);
  w.shade(x, z, width, 0.72);
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      w.box(
        x + a * (width / 2 - 0.09),
        y + 0.36,
        z + b * 0.27,
        0.045,
        0.72,
        0.045,
        "#5c5b52",
      );
}
export function chair(
  w: World,
  x: number,
  z: number,
  back = 1,
  mat = wood,
  y = 0,
) {
  w.wall(x, z, 0.46, 0.46, 0.08, mat, y + 0.43);
  w.box(x, y + 0.8, z + 0.21 * back, 0.46, 0.29, 0.05, mat);
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      w.cyl(
        x + a * 0.17,
        y + (b === back ? 0.41 : 0.22),
        z + b * 0.18,
        0.019,
        b === back ? 0.82 : 0.44,
        steel,
        false,
        0.019,
        8,
      );
}
export function windowPane(
  w: World,
  x: number,
  z: number,
  y: number,
  width: number,
  h: number,
  angle = 0,
) {
  const a = Math.cos(angle),
    b = -Math.sin(angle);
  w.box(x, y, z, width, h, 0.04, w.glow("#fff5d5", 3), false, angle);
  for (let i = 0; i <= Math.ceil(width / 1.1); i++) {
    const dx = -width / 2 + (i * width) / Math.ceil(width / 1.1);
    w.box(
      x + dx * a,
      y,
      z + dx * b,
      0.065,
      h + 0.1,
      0.18,
      "#8e9284",
      false,
      angle,
    );
  }
  for (const i of [-0.5, 0.15, 0.5])
    w.box(x, y + i * h, z, width, 0.08, 0.19, "#777c74", false, angle);
  w.box(x, y - h / 2, z, width, 0.095, 0.46, plaster, false, angle);
  w.stamp(x, z, 6, "rgba(255,242,196,.94)");
}
export function plant(w: World, x: number, z: number, scale = 1, y = 0) {
  const r = 0.34 * scale;
  w.cyl(x, y + r, z, r * 0.71, r * 2, "stone:#c49e79", true, r);
  w.cyl(x, y + 2 * r, z, r, 0.07, "#6a4b36");
  w.cyl(x, y + 1.18 * scale, z, 0.092 * scale, scale, "wood", false, 0.065);
  for (let j = 0; j < 21; j++) {
    const a = j * 2.4,
      l = scale * (0.78 + w.rand() * 0.55),
      v = j / 21;
    const points = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8,
        sw = Math.sin(t * Math.PI) * 0.119 * scale;
      for (const s of [-1, 1])
        points.push(
          x + Math.sin(a) * t * l * (1 - v * 0.7) + Math.cos(a) * s * sw,
          y + scale * (1.63 + t * (1.58 + v) - t * t * 1.86) + s * 0.026,
          z + Math.cos(a) * t * l * (1 - v * 0.7) - Math.sin(a) * s * sw,
        );
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(36), 2));
    const idx = [];
    for (let i = 0; i < 16; i += 2)
      idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = w.mat(["#41603a", "#556634", "#819248"][j % 3]);
    m.side = T.DoubleSide;
    w.batch(g, m);
  }
}
export function locker(
  w: World,
  x: number,
  z: number,
  mat: Finish = "#72999b",
) {
  w.wall(x, z, 0.57, 0.58, 2, mat);
  w.box(x, 1, z + 0.301, 0.53, 1.91, 0.029, "paint:#aabaab");
  for (let j = 0; j < 4; j++)
    w.box(x, 1.68 + j * 0.05, z + 0.32, 0.26, 0.02, 0.02, "#404947");
  w.box(x + 0.15, 1, z + 0.35, 0.03, 0.18, 0.06, steel);
}
