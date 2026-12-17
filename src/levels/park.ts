import * as T from "three";
import { World } from "../world/world";
import { steel, seat } from "../assets/props";
import { dusk, streetlamp, woodland } from "../assets/outside";
import { gate } from "../portals/gate";
const red = "paint:#d1533e",
  cream = "paint:#fff2ce";
function ferris(w: World, x: number, z: number) {
  const r = 9.6,
    h = 12.4;
  w.wall(x, z, 13, 5.5, 0.7, "cement");
  for (const b of [-1, 1]) {
    for (const i of [-1, 1])
      w.rod([x + 5 * i, 0.7, z + b * 2.35], [x, h, z + b * 1.2], 0.235, cream);
    for (const R of [8.44, r])
      w.batch(
        new T.TorusGeometry(R, 0.091, 8, 72).translate(x, h, z + b * 0.92),
        red,
      );
    for (let j = 0; j < 36; j++) {
      const a = (j * Math.PI) / 18,
        p = Math.sin(a),
        q = Math.cos(a);
      w.rod(
        [x, h, z + b * 1.01],
        [x + r * p, h + r * q, z + b * 0.92],
        0.036,
        steel,
      );
      w.rod(
        [x + 8.44 * p, h + 8.44 * q, z + b * 0.92],
        [
          x + r * Math.sin(a + 0.1745),
          h + r * Math.cos(a + 0.1745),
          z + b * 0.92,
        ],
        0.054,
        cream,
      );
      if (j % 2 === 0) {
        const X = x + p * r,
          Y = h + q * r;
        w.rod([X, Y, z + b * 0.9], [X, Y - 1.6, z + b * 0.79], 0.033, steel);
        if (b > 0) {
          const col = [red, "#e1ae48", "#41798b"][j % 3];
          w.cyl(X, Y - 1.59, z, 0.71, 0.74, col, false, 0.86, 12);
          w.cyl(X, Y - 0.41, z, 0.95, 0.26, col, false, 0.52, 12);
          w.cyl(X, Y - 1.23, z, 0.86, 0.07, cream);
        }
      }
      w.batch(
        new T.SphereGeometry(0.085, 8, 6).translate(
          x + r * p,
          h + r * q,
          z + b,
        ),
        w.glow("#ffb056", 3),
      );
    }
  }
  w.rod([x, h, z - 1.55], [x, h, z + 1.55], 1, red);
  w.sign("КОЛЕСО ОБОЗРЕНИЯ", x, 1.82, z + 2.6, 5.8, 0.52, "#954538");
}
export function carousel(w: World, x: number, z: number) {
  w.cyl(x, 0.22, z, 3.54, 0.44, "wood", true, 3.54, 48);
  w.block(x, z, 6.6, 6.6, 0, 4);
  w.cyl(x, 2, z, 0.49, 4, red);
  for (let j = 0; j < 18; j++) {
    const a = (j * Math.PI) / 9;
    w.batch(
      new T.CylinderGeometry(
        0.16,
        3.86,
        1.52,
        4,
        1,
        false,
        a,
        Math.PI / 9,
      ).translate(x, 4.6, z),
      j % 2 ? red : cream,
    );
    const X = x + Math.sin(a) * 3.66,
      Z = z + Math.cos(a) * 3.66;
    w.batch(
      new T.SphereGeometry(0.083, 8, 6).translate(X, 3.78, Z),
      w.glow("#ffcc77", 3),
    );
  }
  const group = new T.Group();
  group.position.set(x, 0, z);
  w.scene.add(group);
  for (let j = 0; j < 9; j++) {
    const a = (j * 6.28) / 9,
      seat = new T.Group();
    seat.rotation.y = a;
    seat.position.set(Math.sin(a) * 2.65, 0, Math.cos(a) * 2.65);
    const pole = new T.Mesh(
      new T.CylinderGeometry(0.034, 0.034, 3.55, 9),
      w.mat(steel),
    );
    pole.position.y = 2.1;
    const body = new T.Mesh(
      new T.SphereGeometry(0.53, 16, 12),
      w.mat([red, cream, "#528285"][j % 3]),
    );
    body.scale.set(1.38, 0.69, 0.79);
    body.position.y = 1.14;
    const back = new T.Mesh(new T.SphereGeometry(0.43, 18, 12), body.material);
    back.position.set(-0.51, 1.39, 0);
    back.scale.set(0.46, 1.1, 0.98);
    const saddle = new T.Mesh(
      new T.CylinderGeometry(0.325, 0.31, 0.11, 18),
      w.mat(cream),
    );
    saddle.position.y = 1.48;
    const head = new T.Mesh(new T.SphereGeometry(0.26, 18, 12), body.material);
    head.scale.set(1.48, 1, 0.91);
    head.position.set(0.56, 1.71, 0);
    const neck = new T.Mesh(
      new T.CylinderGeometry(0.174, 0.236, 0.51, 12),
      body.material,
    );
    neck.position.set(0.47, 1.44, 0);
    seat.add(pole, body, saddle, back, head, neck);
    group.add(seat);
  }
  w.updates.push((t) => (group.rotation.y = 0.095 * t));
}
export function kiosk(w: World, x: number, z: number, title: string) {
  w.wall(x, z, 3.6, 2.62, 2.8, "shutter:#92bdb7");
  w.box(x, 2.74, z, 4.05, 0.26, 3.18, cream);
  w.sign(title, x, 2.58, z + 1.61, 3.91, 0.54, "#984637");
  w.box(x, 1.65, z + 1.34, 2.78, 1.05, 0.1, "#263637");
  for (const i of [-1, 0, 1])
    w.box(x + i * 0.93, 1.65, z + 1.42, 0.042, 1.1, 0.043, cream);
  w.box(x, 1.09, z + 1.48, 3.1, 0.085, 0.57, cream);
  w.sign(
    "  10 – 19  ",
    x + 0.45,
    1.65,
    z + 1.42,
    0.72,
    0.24,
    "#e6d8b8",
    "#37332a",
  );
}
export function park(w: World) {
  dusk(w);
  w.spawn = [0.42, 0, 17];
  w.yaw = -0.065;
  w.box(0, -0.17, 0, 118, 0.29, 112, "grass");
  for (const i of [-1, 1]) {
    w.block(0, i * 27, 60, 0.4);
    w.block(i * 28, 0, 0.4, 60);
    w.box(i * 3.43, 0.04, 0, 0.18, 0.12, 54, "cement");
    for (const z of [-18, -8, 2, 12, 22]) {
      streetlamp(w, i * 3.3, z);
      seat(w, i * 3.81, z - 2.22, (-i * Math.PI) / 2);
    }
  }
  w.box(0, -0.08, 0, 6.8, 0.16, 54, "asphalt");
  w.box(0, -0.1, -3, 56, 0.19, 7, "asphalt");
  w.box(0, -0.11, -19, 52, 0.2, 6, "asphalt");
  const trees = [];
  for (let i = 0; i < 148; i++) {
    const x = (w.rand() - 0.5) * 78,
      z = (w.rand() - 0.5) * 74;
    if (
      Math.abs(x) > 19 ||
      z > 20 ||
      z < -28 ||
      (x < -6 && z > 6) ||
      (x > 6 && z < -10 && z > -15)
    )
      trees.push([x, z]);
  }
  woodland(w, trees);
  ferris(w, -7, -13);
  carousel(w, 10, 2);
  kiosk(w, -6, 3, "МОРОЖЕНОЕ");
  kiosk(w, 5.9, -8, "КАССА");
  w.cyl(13, 0.25, -19, 4.7, 0.5, "wood", true, 4.7, 40);
  w.sign("ТАНЦПЛОЩАДКА", 13, 2.4, -22, 5, 0.65);
  for (let j = -28; j <= 28; j++) {
    if (Math.abs(Math.abs(j) - 3) > 1) w.cyl(j, 1, -24, 0.056, 2, steel, true);
  }
  for (const x of [-3, 3]) {
    gate(w, x, -24, x < 0 ? "ВЫХОД" : "ПАВИЛЬОН");
    w.wall(x - 1.45, -24, 1.25, 1, 2.9, cream);
    w.wall(x + 1.45, -24, 1.25, 1, 2.9, cream);
  }
  for (const x of [-2, 2]) {
    w.box(x, 1.22, -23.43, 0.16, 2.52, 0.1, steel);
  }
  w.box(0, 2.92, -24, 10.8, 0.26, 2.41, cream);
  w.sign(
    "ПАРК   КУЛЬТУРЫ   И   ОТДЫХА",
    0,
    3.46,
    -23.6,
    8.4,
    0.91,
    "#5d352c",
    "#ffe6ab",
  );
  for (let j = 0; j < 17; j++)
    w.box(-8 + j, 0.67, -7.42, 0.06, 1.3, 0.07, cream);
  for (const y of [0.23, 1.08])
    w.rod([-8, y, -7.42], [8, y, -7.42], 0.03, cream);
  w.block(0, -7.42, 16, 0.1, 0, 1.3);
  w.sounds.push(["music", 11, 2, 1]);
}
