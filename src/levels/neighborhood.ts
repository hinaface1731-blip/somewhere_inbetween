import { World } from "../world/world";
import { dusk, streetlamp, woodland } from "../assets/outside";
import { seat, steel, wood } from "../assets/props";
import { exitWall } from "../portals/gate";
import * as T from "three";
const concrete = "cement:#b6ad98";
function tower(
  w: World,
  x: number,
  z: number,
  angle: number,
  floors: number,
  entrances = false,
) {
  const a = Math.cos(angle),
    b = Math.sin(angle);
  const slab = (
    i: number,
    y: number,
    d: number,
    width: number,
    h: number,
    t: number,
    mat: string | T.Material,
  ) => {
    w.box(
      x + a * i + b * d,
      y,
      z - b * i + a * d,
      width,
      h,
      t,
      mat,
      false,
      angle,
    );
  };
  if (!entrances) slab(0, 1.52, -2, 42, 3.04, 4, concrete);
  slab(0, 3.04 + (floors - 1) * 1.48, -2, 42, (floors - 1) * 2.96, 4, concrete);
  slab(0, floors * 2.96 + 0.12, -1.92, 42.4, 0.28, 4.36, "#6a655b");
  for (let j = 0; j < floors; j++) {
    const y = 1.65 + j * 2.96;
    slab(0, y + 1.31, 0.04, 42, 0.059, 0.09, "#716e64");
    for (let col = 0; col < 14; col++) {
      const i = col * 3 - 19.5;
      slab(i - 1.5, y, 0.04, 0.055, 2.96, 0.07, "#716e64");
      if (entrances && !j && Math.abs(Math.abs(i) - 7.5) < 2) continue;
      slab(i, y, 0.04, 1.84, 1.68, 0.22, "#acaa99");
      const lit = w.rand() < 0.095;
      slab(
        i,
        y,
        0.16,
        1.68,
        1.52,
        0.04,
        lit ? w.glow(w.rand() < 0.65 ? "#ffbd6d" : "#fff4c2", 2) : "#263240",
      );
      slab(i + 0.23, y, 0.2, 0.08, 1.6, 0.04, "#bbb3a0");
      if (col % 4 === 0 && j) {
        slab(i, y - 0.87, 0.52, 2.68, 0.18, 1.22, "#a9a7a3");
        slab(i, y - 0.35, 1.08, 2.64, 0.92, 0.07, "shutter:#8e9d99");
        for (const k of [-1, 1])
          slab(i + k * 1.3, y - 0.35, 0.55, 0.06, 0.94, 1.11, concrete);
      }
    }
  }
}
export function swing(w: World, x: number, z: number) {
  for (const i of [-1.4, 1.4])
    for (const s of [-1, 1])
      w.rod([x + i, 0, z + s], [x + i, 2.65, z], 0.05, "#b74532");
  w.rod([x - 1.55, 2.65, z], [x + 1.55, 2.65, z], 0.064, "#315680");
  for (const a of [-0.65, 0.65]) {
    for (const i of [-0.32, 0.32])
      w.rod([x + a + i, 2.65, z], [x + a + i, 0.51, z + 0.12], 0.02, steel);
    w.box(x + a, 0.49, z + 0.12, 0.74, 0.08, 0.42, wood);
  }
  w.block(x, z, 2.88, 1.28, 0, 2.7);
}
export function courtyard(w: World) {
  const snow = w.id === 11;
  dusk(w, snow);
  w.spawn = [1.54, 0, 14];
  w.yaw = 0.12;
  w.box(0, -0.17, 0, 60, 0.31, 55, snow ? "paint:#ffffff" : "grass");
  w.box(0, -0.1, 0, 5, 0.2, 42, snow ? "cement:#dddde7" : "asphalt");
  for (const z of [-17, 12]) w.box(0, -0.115, z, 41, 0.22, 4, "asphalt");
  tower(w, 0, -20, 0, snow ? 9 : 5, true);
  exitWall(w, -20, 42, 3.04, concrete, ["ПОДЪЕЗД  1", "ПОДЪЕЗД  2"], 7.5);
  tower(w, 0, 20, Math.PI, 5);
  w.block(0, 20, 42, 0.7);
  const trees = [];
  for (const s of [-1, 1]) {
    tower(w, s * 20, 0, (-s * Math.PI) / 2, 9);
    w.block(s * 20, 0, 0.7, 42);
    const x = s * 7.5;
    w.box(x, 2.92, -19.35, 3.4, 0.2, 1.7, "cement");
    w.box(x + 1.13, 1.36, -19.76, 0.22, 0.35, 0.08, "#272726");
    w.sign(
      "1 2 3\u2002",
      x + 1.13,
      1.38,
      -19.71,
      0.19,
      0.09,
      "#282924",
      "#dfc996",
    );
    seat(w, x + 3, -18.54);
    streetlamp(w, s * 3, -15);
    streetlamp(w, s * 3, 8);
    seat(w, s * 3.13, 6, (-s * Math.PI) / 2);
    for (let j = 0; j < 10; j++)
      trees.push([s * (12 + 5 * w.rand()), j * 2.8 - 14, 6 + w.rand() * 10]);
  }
  woodland(w, trees);
  swing(w, -7, 2);
  w.box(7, 0.09, 3, 4, 0.19, 4, snow ? "paint" : "carpet:#ffe1a0");
  for (const i of [-2, 2]) {
    w.wall(7 + i, 3, 0.18, 4, 0.34, "#ac472f");
    w.wall(7, 3 + i, 4, 0.17, 0.34, "#375f92");
  }
  for (const i of [-9, -4]) w.cyl(i, 1.1, -7, 0.052, 2.2, steel, true);
  for (const i of [-0.3, 0, 0.3])
    w.rod([-9, 2.08, -7 + i], [-4, 2.08, -7 + i], 0.013, steel);
  for (let j = 0; j < 4; j++) garage(w, 5 + j * 3.45, -10, j);
  if (snow) {
    const pos = Float32Array.from(
      { length: 7500 },
      (_, i) => w.rand() * (i % 3 === 1 ? 25 : 44) - (i % 3 === 1 ? 0 : 22),
    );
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    const m = new T.PointsMaterial({ color: 0xffffff, size: 0.057 });
    w.scene.add(new T.Points(g, m));
    w.updates.push((_, dt) => {
      for (let j = 1; j < pos.length; j += 3)
        pos[j] = (pos[j] - dt * 1.52 + 25) % 25;
      g.attributes.position.needsUpdate = true;
    });
    w.cleanup.push(() => {
      g.dispose();
      m.dispose();
    });
  }
}
export function garage(w: World, x: number, z: number, n: number) {
  w.wall(x, z, 3.43, 4.6, 2.74, concrete);
  w.box(x, 2.75, z, 3.45, 0.12, 4.89, "#443933");
  for (const i of [-1, 1])
    w.box(
      x + i * 0.76,
      1.21,
      z + 2.32,
      1.49,
      2.37,
      0.1,
      ["paint:#6b8a8e", "#713931", "#89896d"][n % 3],
    );
  w.sign("№ " + (138 + n), x + 0.77, 1.68, z + 2.38, 0.68, 0.26, "#383835");
}
