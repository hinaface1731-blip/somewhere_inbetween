import * as T from "three";
import { World } from "../world/world";
import { locker, steel, windowPane } from "../assets/props";
import { exitWall } from "../portals/gate";
import { reflection } from "../rendering/render";
import { lightSwitch } from "../interactions/switch";
const tile = "tile:#f9f2dc",
  blue = "tile:#428c99";
function arch(w: World, x: number, z: number, r: number) {
  const shape = new T.Shape();
  shape.moveTo(-r, 6.6);
  shape.lineTo(-r, 2.4);
  shape.absarc(0, 2.4, r, Math.PI, 0, true);
  shape.lineTo(r, 6.6);
  shape.closePath();
  const g = new T.ExtrudeGeometry(shape, {
    depth: 1.04,
    bevelEnabled: false,
    curveSegments: 26,
  });
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) / 1.3, uv.getY(i) / 1.3);
  w.batch(g.translate(x, 0, z - 0.52), tile);
  w.block(x, z, 2 * r, 1.04, 2.4 + r * 0.62, 6.6);
}
function ladder(w: World, x: number, z: number) {
  for (const i of [-0.32, 0.32]) {
    const pts = [
      [-0.42, 0.03],
      [-0.42, 0.53],
      [-0.34, 0.73],
      [-0.12, 0.8],
      [0.08, 0.72],
      [0.17, 0.48],
      [0.17, -1.23],
    ].map(([a, b]) => new T.Vector3(a + x, b, z + i));
    w.batch(
      new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.037, 12, false),
      steel,
    );
    w.cyl(x - 0.42, 0.044, z + i, 0.113, 0.075, steel);
  }
  for (let i = 0; i < 5; i++)
    w.rod(
      [x + 0.17, -0.18 - i * 0.25, z - 0.32],
      [x + 0.17, -0.18 - i * 0.25, z + 0.32],
      0.043,
      steel,
    );
}
export function pools(w: World) {
  w.spawn = [-5.45, 0, 13.3];
  w.yaw = -0.35;
  w.mood(0xc3dfdb, 0.027, 0xe4fdff, 1.28, 0xffe6af, 4.6, [17, 8, 6]);
  w.water = -0.115;
  const depth = (z: number) => Math.min(1.34, 0.45 + Math.max(0, 7 - z) * 0.12);
  const edge = (x: number, z: number) =>
    Math.min(x + 3.6, 7.4 - x, z + 16, 14 - z);
  w.ground = (x, z) => -Math.min(depth(z), Math.max(0, edge(x, z)) * 0.91);
  w.box(-7.3, -0.24, 0, 7.4, 0.48, 40, tile);
  w.box(9.2, -0.24, 0, 3.6, 0.48, 40, tile);
  w.box(1.9, -0.24, 17, 11, 0.48, 6, tile);
  w.box(1.9, -0.24, -18, 11, 0.48, 4, tile);
  for (let i = 0; i < 10; i++) {
    const y = -0.07 - i * 0.14,
      a = 0.15 * i;
    for (const x of [-3.6 + a, 7.4 - a])
      w.box(x, y, -1, 0.31, 0.14, 30 - a * 2, i === 0 ? blue : tile);
    for (const z of [-16 + a, 14 - a])
      w.box(1.9, y, z, 11 - a * 2, 0.14, 0.31, i === 0 ? blue : tile);
  }
  for (let j = 0; j < 60; j++)
    w.box(
      1.9,
      -depth(13.75 - j * 0.5) - 0.08,
      13.75 - j * 0.5,
      10.8,
      0.16,
      0.5,
      "tile:#9ddddd",
    );
  reflection(w, 1.9, w.water, -1, 11, 30);
  for (const z of [10.5, -4, -13]) ladder(w, -3.6, z);
  w.box(0, 6.75, 0, 22, 0.3, 40, tile);
  w.wall(-11, 0, 0.4, 40, 6.6, tile);
  w.wall(0, 20, 22, 0.3, 6.6, tile);
  for (const z of [-11, -1, 17]) {
    let a = -11;
    for (const [x, r] of [
      [-5.6, 1.68],
      [1.8, 3.86],
      [9.1, 1.31],
    ]) {
      w.wall((a + x - r) / 2, z, x - r - a, 1.04, 6.6, tile, -0.02);
      arch(w, x, z, r);
      a = x + r;
    }
    w.wall((a + 11) / 2, z, 11 - a, 1.04, 6.6, tile);
  }
  for (let i = 0; i < 8; i++) {
    const z = i * 5 - 17.5;
    w.wall(10.98, z, 0.5, 5, 1.28, tile);
    w.wall(10.98, z, 0.5, 5, 1.1, tile, 5.5);
    w.wall(10.98, z - 2.5, 0.51, 0.5, 6.6, tile);
    windowPane(w, 11, z, 3.39, 4.5, 4.22, Math.PI / 2);
    w.cyl(-7.92, 3.3, z, 0.52, 6.6, tile, true);
    w.cyl(-7.92, 0.17, z, 0.55, 0.3, blue);
  }
  for (let j = 0; j < 9; j++) locker(w, -10.25 + j * 0.59, -18.95);
  for (const z of [-9, -6, -3]) {
    w.rod([-10.6, 1, z], [-10.6, 2.38, z], 0.032, steel);
    w.rod([-10.6, 2.38, z], [-10.07, 2.38, z], 0.035, steel);
    w.cyl(-10.07, 2.35, z, 0.13, 0.06, steel);
  }
  for (let j = 0; j < 4; j++)
    w.box(-10.76, 4.6, 11 - j * 6, 0.07, 0.63, 1.58, "shutter:#809596");
  exitWall(w, -20, 22, 6.6, tile, ["ВЫХОД", "РАЗДЕВАЛКА"], 4.2);
  lightSwitch(w, 2.91, -19.75);
  w.sounds.push(["drop", -9, 1, -6], ["water", 4, 0, 5]);
}
