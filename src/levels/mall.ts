import { World } from "../world/world";
import { lamp, plant, steel, chair, desk, plaster } from "../assets/props";
import { exitWall } from "../portals/gate";
import { reflection } from "../rendering/render";
import { lightSwitch } from "../interactions/switch";
import * as T from "three";
function rail(w: World, x: number, z: number, l: number, side = false) {
  const a = side ? 0 : 1,
    b = 1 - a;
  w.wall(x, z, a * l + 0.06, b * l + 0.06, 1.1, w.glass(), 4.3);
  w.rod(
    [x - (a * l) / 2, 5.4, z - (b * l) / 2],
    [x + (a * l) / 2, 5.4, z + (b * l) / 2],
    0.062,
    steel,
  );
  for (let j = -l / 2; j <= l / 2; j += 1.5)
    w.cyl(x + a * j, 4.84, z + b * j, 0.042, 1.1, steel);
}
function shops(w: World, s: number, y: number) {
  const names = [
    "Мир обуви",
    "ТЕХНОСИЛА",
    "ОПТИКА",
    "СВЯЗЬ",
    "ЗОЛОТО",
    "ДЕТСКИЙ МИР",
    "ДЕНИМ",
    "ФОТО • 10×15",
  ];
  for (let j = 0; j < 6; j++) {
    const z = j * 6 - 15,
      a = (-Math.PI / 2) * s,
      open = j === (s === 1 ? 2 : 4);
    w.box(s * 10, y + 3.47, z, 0.42, 1.26, 6, plaster);
    const k = (j + (s === 1 ? 3 : 0) + Math.floor(y)) % 8;
    w.sign(
      names[k],
      s * 9.74,
      y + 3.52,
      z,
      4.9,
      0.85,
      ["#55414a", "#ab3829", "#317d89", "#d69132"][k % 4],
      "#fff4dc",
      a,
    );
    w.wall(s * 12.7, z - 3, 5.8, 0.23, 4.25, plaster, y);
    for (const b of [-1, 1]) {
      w.wall(s * 10, z + 2.83 * b, 0.44, 0.36, 3.95, steel, y);
      w.wall(s * 10, z + 1.91 * b, 0.08, 1.57, 2.87, w.glass(), y);
    }
    if (!open) w.wall(s * 10.08, z, 0.07, 2.35, 2.87, "shutter:#aaa9a1", y);
    lamp(w, s * 12, z, y + 4.17, open || w.rand() > 0.45);
    for (let q = 0; q < 3; q++)
      w.wall(s * 14.1, z, 1.12, 4, 0.13, "wood", y + 0.5 + q * 0.7);
    if (open) {
      w.wall(s * 12.89, z + 1.3, 1.42, 1.04, 1.01, "#e4d3bc", y);
      w.box(s * 12.89, y + 1.04, z + 1.3, 1.55, 0.09, 1.16, steel);
      w.box(s * 12.91, y + 1.25, z + 1.3, 0.32, 0.38, 0.48, "#292621");
      w.sign(
        "СКИДКИ  −50%",
        s * 14.22,
        y + 2.64,
        z,
        3.8,
        0.65,
        "#932e2c",
        "#f6e8d2",
        a,
      );
    } else if (j % 2) {
      w.sign(
        "АРЕНДА",
        s * 9.99,
        y + 1.62,
        z,
        1.65,
        0.43,
        "#dfdabb",
        "#963e31",
        a,
      );
    }
  }
}
export function mall(w: World) {
  w.spawn = [-0.6, 0, 13.55];
  w.yaw = -0.146;
  w.mood(0xdac6b5, 0.019, 0xfff5ec, 1.65, 0xffe2b9, 2.8, [4, 18, 3]);
  w.box(0, -0.12, 0, 32, 0.24, 42, "stone");
  reflection(w, 0, 0.008, 0, 30, 40, false);
  w.wall(0, 21, 32, 0.25, 9, plaster);
  for (const s of [-1, 1]) {
    w.wall(s * 16, 0, 0.25, 42, 9, plaster);
    w.box(s * 11, 4.12, 0, 10, 0.36, 42, "stone");
    w.box(s * 10.5, 8.74, 0, 11, 0.32, 42, "ceiling");
    w.box(0, 4.12, s * 16.5, 12, 0.36, 9, "stone");
    w.box(0, 8.74, s * 17.5, 10, 0.32, 7, "ceiling");
    w.box(s * 6, 4.1, 0, 0.2, 0.52, 24, "paint:#a87456");
    rail(w, s * 6, 0, 24, true);
    for (const y of [0, 4.3]) shops(w, s, y);
    for (let z = -16; z <= 16; z += 4) {
      for (const y of [0, 4.3]) lamp(w, s * 8, z, y + 4);
      if (z % 8 === 0) {
        w.cyl(s * 6.71, 4.3, z, 0.47, 8.6, "stone", true);
        w.cyl(s * 6.71, 0.31, z, 0.51, 0.62, steel);
      }
    }
    for (const z of [-8, 6, 13]) plant(w, s * 5.31, z, 1.47);
  }
  rail(w, 0, -12, 12);
  rail(w, 2, 12, 8);
  // Two side-by-side escalators leading to the south balcony.
  for (const x of [-4.84, -3.05]) {
    for (let j = 0; j < 46; j++) {
      const y = ((j + 1) * 4.3) / 46,
        z = 3 + ((j + 0.5) * 9) / 46;
      w.box(x, y - 0.31, z, 1.69, 0.62, 0.2, "metal:#636467");
      w.box(x, y, z - 0.09, 1.6, 0.014, 0.026, "#e9b64d");
    }
    for (const a of [-0.85, 0.85]) {
      const b = x + a;
      for (const h of [0, 0.9])
        w.rod([b, h, 3], [b, h + 4.3, 12], 0.073, h ? "#231f23" : steel);
      for (let i = 0; i < 18; i++) {
        w.wall(
          b,
          3.25 + i * 0.5,
          0.087,
          0.51,
          0.89,
          w.glass(),
          0.1 + (i * 4.3) / 18,
        );
      }
    }
  }
  w.ground = (x, z) =>
    Math.abs(x) >= 6 || Math.abs(z) >= 12
      ? 0
      : x >= -5.8 && x < -2 && z >= 3
        ? ((z - 3) * 4.3) / 9
        : 0;
  // The balcony overlaps the ground floor. Select its walkable surface by player height.
  const ramp = w.ground;
  w.ground = (x, z) =>
    Math.abs(x) >= 6 || Math.abs(z) >= 12 ? (w.upper ? 4.3 : 0) : ramp(x, z);
  w.block(-5.84, 7.6, 0.16, 9.2, 0, 5);
  w.block(-2.1, 7.6, 0.16, 9.2, 0, 5);
  w.block(-3.93, 7.6, 0.13, 9.2, 0, 5);
  // Brushed side panels and moving tread edges.
  const moving = new T.InstancedMesh(
    new T.BoxGeometry(1.48, 0.013, 0.024),
    w.mat("#dedac7"),
    90,
  );
  const matrix = new T.Matrix4();
  w.scene.add(moving);
  w.updates.push((t) => {
    for (let j = 0; j < 90; j++) {
      const u =
        ((j % 45) + ((1 + ((t * 0.48 * (j < 45 ? 1 : -1)) % 1)) % 1)) / 45;
      moving.setMatrixAt(
        j,
        matrix.makeTranslation(
          j < 45 ? -4.84 : -3.05,
          (Math.ceil(u * 46) * 4.3) / 46 + 0.014,
          3 + 9 * u,
        ),
      );
    }
    moving.instanceMatrix.needsUpdate = true;
  });
  w.box(0, 8.8, 0, 10, 0.03, 28, w.glow("#e6faff", 3));
  for (let i = -7; i <= 7; i++) {
    w.box(0, 8.62, i * 2, 10, 0.14, 0.09, steel);
    if (i % 2 === 0) w.rod([-5, 8.51, i * 2], [5, 7.42, i * 2], 0.06, steel);
  }
  for (let i = -4; i < 5; i++) w.box(i, 8.55, 0, 0.052, 0.11, 28, steel);
  w.cyl(0.68, 0.32, -1, 2.5, 0.64, "stone:#a17f70", true, 2.65, 56);
  w.cyl(0.68, 0.66, -1, 2.37, 0.05, "tile:#65bfcb");
  w.cyl(0.68, 1.28, -1, 0.27, 1.4, steel);
  w.cyl(0.68, 1.81, -1, 0.47, 0.38, "stone", false, 1.2);
  const stream = w.glow("#b9dae3");
  for (let j = 0; j < 24; j++) {
    const a = j * 0.262,
      pts = [];
    for (let i = 0; i <= 10; i++)
      pts.push(
        new T.Vector3(
          0.68 + Math.sin(a) * (0.92 + i * 0.097),
          2 + 0.193 * i - 0.0324 * i * i,
          -1 + Math.cos(a) * (0.92 + i * 0.097),
        ),
      );
    w.batch(
      new T.TubeGeometry(new T.CatmullRomCurve3(pts), 13, 0.014, 5),
      stream,
    );
  }
  for (const x of [3.1, 5.1, 7.1])
    for (const z of [14.2, 17.4]) {
      desk(w, x, z, 1.15, 4.3);
      for (const s of [-1, 1]) chair(w, x, z + s * 0.71, s, "#cd6045", 4.3);
    }
  w.sign(
    "КАФЕ   •   БЛИННАЯ",
    5,
    6.85,
    20.8,
    7,
    1,
    "#93382b",
    "#fff7cc",
    Math.PI,
  );
  for (let j = 0; j < 3; j++) {
    const x = 2 + j * 1.3;
    w.wall(x, 9, 1.05, 1, 1.95, ["#8b3830", "#265372", "#ddb752"][j]);
    w.sign("ИГРА", x, 1.71, 9.51, 0.85, 0.25);
    w.box(x, 1.25, 9.51, 0.8, 0.54, 0.04, "#191a22");
    w.box(x, 0.9, 9.65, 1, 0.1, 0.31, "#45495c");
    w.box(x, 1.9, 9.6, 1.12, 0.08, 0.28, "#363449");
    w.box(x, 0.59, 9.526, 0.29, 0.26, 0.09, "#353141");
    w.box(x, 0.62, 9.58, 0.018, 0.12, 0.02, steel);
    for (let k = 0; k < 3; k++)
      w.cyl(
        x + 0.12 + k * 0.099,
        0.98,
        9.68,
        0.041,
        0.046,
        ["#a0251e", "#238396", "#e7ba49"][k],
      );
    w.cyl(x - 0.26, 1.05, 9.68, 0.02, 0.22, steel);
    w.batch(
      new T.SphereGeometry(0.062, 12, 8).translate(x - 0.26, 1.16, 9.68),
      "#ce4334",
    );
    if (j === 1)
      w.sign("СТАРТ", x, 1.25, 9.536, 0.71, 0.18, "#181928", "#d7ad60");
  }
  exitWall(w, -21, 32, 4.2, plaster, ["СЛУЖЕБНЫЙ", "▲  03"], 3);
  w.wall(0, -21, 32, 0.3, 4.5, plaster, 4.2);
  for (const x of [-4.6, -1.5]) {
    w.wall(x, -18, 0.22, 5.73, 3.97, plaster);
    w.box(x, -0.001, -18, 0.36, 0.15, 5.8, "#827562");
  }
  lamp(w, -3, -18, 3.97);
  w.sign("ВЫХОД  ↑", -3, 3.23, -15.08, 2.1, 0.42, "#236357");
  w.wall(-3, -15.14, 3.22, 0.19, 1.13, plaster, 2.87);
  w.wall(-6.3, -19, 0.2, 3.87, 3.88, "tile");
  w.wall(-11.38, -17.2, 6, 0.16, 3.88, "tile");
  for (const x of [-8, -9.6]) {
    w.cyl(x, 0.75, -20.3, 0.41, 0.13, plaster, true, 0.49);
    w.cyl(x, 0.35, -20.3, 0.16, 0.71, plaster);
  }

  w.sign("WC   ←", -8, 2.3, -16.97, 1.44, 0.55);
  for (let i = 0; i < 3; i++) {
    w.wall(-13 + i * 1.6, -19.5, 0.1, 2.5, 2.25, "#beb8a8");
    w.cyl(-12.2 + i * 1.6, 0.28, -20, 0.32, 0.56, plaster, true);
  }
  lightSwitch(w, -1.8, -20.7);
  w.sounds.push(["motor", -4, 2, 7], ["water", 1, 1, -1], ["music", 5, 6, 17]);
}
