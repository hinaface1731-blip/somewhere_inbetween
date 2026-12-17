import { World } from "../world/world";
import {
  chair,
  desk,
  lamp,
  locker,
  plant,
  plaster,
  seat,
  steel,
  windowPane,
  wood,
} from "../assets/props";
import { exitWall } from "../portals/gate";
import { lightSwitch } from "../interactions/switch";
import * as T from "three";
export function clock(w: World, x: number, y: number, z: number) {
  w.rod([x, y, z - 0.1], [x, y, z], 0.415, "#433c35");
  w.rod([x, y, z], [x, y, z + 0.03], 0.376, "#fff6de");
  for (let j = 0; j < 12; j++)
    w.box(
      x + 0.32 * Math.sin((j * Math.PI) / 6),
      y + 0.32 * Math.cos((j * Math.PI) / 6),
      z + 0.04,
      0.026,
      0.046,
      0.017,
      "#343131",
    );
  w.rod([x, y, z + 0.06], [x + 0.28, y + 0.06, z + 0.06], 0.014, "#242322");
  w.rod([x, y, z + 0.06], [x - 0.12, y - 0.17, z + 0.06], 0.02, "#242322");
}
export function hall(
  w: World,
  width: number,
  depth: number,
  h: number,
  floor: string,
) {
  w.box(0, -0.1, 0, width, 0.2, depth, floor);
  w.box(0, h + 0.1, 0, width, 0.2, depth, plaster);
  w.wall(0, depth / 2, width, 0.3, h, plaster);
  for (const side of [-1, 1]) {
    const x = (side * width) / 2;
    w.wall(x, 0, 0.3, depth, 1, plaster);
    w.wall(x, 0, 0.3, depth, 0.43, plaster, h - 0.43);
    for (let j = -depth / 2; j < depth / 2; j += 4) {
      w.wall(x, j, 0.4, 0.37, h, plaster);
      windowPane(w, x, j + 2, (h + 0.57) / 2, 3.68, h - 1.43, Math.PI / 2);
      if (h < 5)
        for (let k = -5; k < 6; k++)
          w.box(
            x - side * 0.23,
            0.47,
            j + 2 + k * 0.13,
            0.2,
            0.58,
            0.094,
            "#d7cdb5",
          );
    }
  }
}
export function school(w: World) {
  const clinic = w.id === 14,
    green = clinic ? "paint:#86bfc7" : "paint:#7eb593";
  w.spawn = [0.37, 0, 17];
  w.yaw = 0.07;
  w.mood(0xe4caa2, 0.022, 0xfffcf4, 1.36, 0xffce81, 4.42, [20, 5, 4]);
  hall(w, 24, 40, 3.65, clinic ? "tile" : "lino");
  exitWall(
    w,
    -20,
    24,
    3.65,
    green,
    clinic ? ["ПРОЦЕДУРНАЯ", "ВЫХОД"] : ["РАЗДЕВАЛКА", "УЧИТЕЛЬСКАЯ"],
    1.32,
  );
  clock(w, 0, 2.92, -19.64);
  lightSwitch(w, 0.2, -19.68);
  function partition(x: number, z: number, a: number, d: number) {
    w.wall(x, z, a, d, 1.58, green);
    w.wall(x, z, a, d, 2.07, plaster, 1.58);
    w.box(x, 1.59, z, a + 0.02, 0.045, d + 0.02, "#3f5f4b");
    w.box(x, 0.085, z, a + 0.04, 0.17, d + 0.03, wood);
  }
  for (let i = 0; i < 4; i++) {
    const z = i * 10 - 15;
    for (const s of [-1, 1]) {
      const x = s * 7.4;
      if (i) partition(x, z - 5, 9.3, 0.22);
      partition(s * 2.8, z - 1.1, 0.22, 7.8);
      partition(s * 2.8, z + 4.71, 0.22, 0.58);
      w.wall(s * 2.8, z + 3.6, 0.22, 1.64, 1.23, plaster, 2.42);
      w.wall(s * 3.6, z + 2.82, 1.63, 0.085, 2.41, wood);
      w.sign(
        101 +
          2 * i +
          (s > 0 ? 1 : 0) +
          "  " +
          (clinic
            ? "КАБИНЕТ"
            : ["ГАРДЕРОБ", "СПОРТЗАЛ", "МАТЕМАТИКА", "СТОЛОВАЯ"][i]),
        s * 2.668,
        2.07,
        z + 1.62,
        1.86,
        0.31,
        "#643823",
        "#f3d9b8",
        (-s * Math.PI) / 2,
      );
      lamp(w, x, z, 3.65);
      if (clinic) {
        seat(w, x, z + 2);
        desk(w, x, z - 2);
        chair(w, x, z - 3, -1);
        w.wall(x + 2, z - 3, 1.24, 0.68, 2, plaster);
        w.sign("✚", x + 2, 1.51, z - 2.64, 0.45, 0.45, "#eeeada", "#b63325");
        w.wall(x - 2, z, 1.07, 2.4, 0.68, "#85a2a3");
        w.box(x - 2, 0.74, z - 0.81, 1, 0.13, 0.61, plaster);
      } else if (!i) {
        for (let j = 0; j < 11; j++) locker(w, x - 3 + j * 0.58, z - 4.45);
        seat(w, x, z);
      } else if (i === 1) {
        w.box(x, 0.02, z, 8.85, 0.04, 9.8, "wood");
        w.box(x, 2.7, z - 4.79, 1.9, 1.25, 0.12, "#e1d9c6");
        w.batch(
          new T.TorusGeometry(0.23, 0.021, 8, 24)
            .rotateX(Math.PI / 2)
            .translate(x, 2.37, z - 4.48),
          "#b34129",
        );
        for (let j = 0; j < 10; j++)
          w.rod(
            [x - 3.4, 0.3 + j * 0.28, z - 4.7],
            [x - 2, 0.3 + j * 0.28, z - 4.7],
            0.04,
            wood,
          );
      } else {
        for (let j = -1; j <= 1; j++)
          for (let k = -1; k <= 1; k++) {
            desk(w, x + j * 2.25, z + k * 2.3);
            chair(w, x + j * 2.25, z + k * 2.3 + 0.64);
            if (i === 3) chair(w, x + j * 2.25, z + k * 2.3 - 0.64, -1);
          }
        if (i === 2) {
          w.sign(
            "  26 мая     •     Классная работа",
            x,
            1.69,
            z - 4.85,
            4.45,
            1.39,
            "#28463d",
            "#9daea1",
          );
          w.box(x, 0.97, z - 4.77, 4.58, 0.08, 0.14, wood);
        } else w.sign("ПРИЯТНОГО АППЕТИТА", x, 2.27, z - 4.82, 4, 0.45);
      }
    }
    lamp(w, 0, z - 2.5, 3.65);
    lamp(w, 0, z + 2.5, 3.65, w.rand() > 0.36);
    if (i !== 1) {
      w.box(-2.62, 1.68, z - 2.1, 0.21, 1.27, 2.35, wood);
      for (let j = 0; j < 4; j++) {
        const zz = z - 2.95 + j * 0.53;
        w.box(-2.49, 1.63, zz, 0.02, 0.72, 0.44, "#e3dbbf");
        for (let row = 0; row < 9; row++)
          w.box(
            -2.474,
            1.84 - row * 0.046,
            zz,
            0.02,
            0.008,
            0.28 + w.rand() * 0.11,
            "#797464",
          );
        w.box(-2.471, 1.93, zz, 0.018, 0.024, 0.025, "#984231");
      }
      w.sign(
        clinic ? "РАСПИСАНИЕ ПРИЁМА" : "ОБЪЯВЛЕНИЯ",
        -2.48,
        2.19,
        z - 2.1,
        2.08,
        0.22,
        "#744533",
        "#ffedc9",
        Math.PI / 2,
      );
    } else {
      windowPane(w, -2.61, z, 2.45, 3.75, 1.66, Math.PI / 2);
      w.stamp(-1, z, 4);
    }
  }
  w.sounds.push(["bell", -7, 3, -12]);
}
export function sanatorium(w: World) {
  w.spawn = [-1.2, 0, 16];
  w.yaw = -0.14;
  w.foot = "carpet";
  w.mood(0xe2ceb6, 0.023, 0xfff3cc, 1.58, 0xffd294, 3.1, [16, 8, -2]);
  hall(w, 26, 40, 7.1, "stone");
  exitWall(w, -20, 26, 7.1, plaster, ["ГРЯЗЕЛЕЧЕНИЕ", "▲  0"], 6);
  w.sign(
    "С А Н А Т О Р И Й     « З А Р Я »",
    0,
    5.49,
    -19.8,
    14,
    1.1,
    "#926950",
  );
  w.box(0, 0.021, 6, 3.9, 0.04, 27, "carpet:#a9543b");
  for (const s of [-1, 1]) {
    w.box(s * 1.66, 0.044, 6, 0.095, 0.01, 27, "#edc069");
    for (let z = -14; z <= 15; z += 7) {
      w.cyl(4.5 * s, 3.55, z, 0.51, 7.1, "mosaic", true);
      w.cyl(4.5 * s, 6.65, z, 0.51, 0.84, "stone", false, 1.22);
      plant(w, s * (7 + w.rand() * 3), z, 1.1 + w.rand() * 0.7);
      seat(w, s * 5.7, z + 2.31, (-s * Math.PI) / 2);
    }
    for (let i = 0; i < 4; i++) {
      desk(w, s * 9, -17 + i * 1.7);
      chair(w, s * 9, -16.37 + i * 1.7);
      w.cyl(s * 9, 0.805, -17 + i * 1.7, 0.16, 0.028, plaster);
      w.cyl(s * 9 + 0.36, 0.87, -17 + i * 1.7, 0.064, 0.148, steel);
    }
  }
  for (let j = 0; j < 16; j++)
    w.box(0, j * 0.18 - 0.064, -5 - j * 0.42, 4.7, 0.18, 0.44, "stone");
  w.box(0, 2.73, -15.86, 5.2, 0.15, 8.28, "stone");
  w.ground = (x, z) =>
    Math.abs(x) < 2.35 && z < -5 ? Math.min(2.81, (-5 - z) * 0.43) : 0;
  w.wall(0, -19.62, 5.2, 0.21, 3.68, "mosaic", 2.8);
  clock(w, 0, 4.76, -19.44);
  for (const s of [-1, 1]) {
    w.rod([s * 2.33, 0.88, -5], [s * 2.33, 3.68, -11.6], 0.065, steel);
    w.block(s * 2.4, -12.5, 0.1, 15, 0, 4);
    plant(w, s * 1.7, -16, 1.18, 2.81);
  }
  for (let j = 0; j < 3; j++) {
    w.cyl(0, 6.02, 12 - j * 6, 0.044, 2.16, steel);
    w.cyl(0, 5.04, 12 - j * 6, 0.96, 0.32, w.glow("#ffe6ae", 2.4), false, 0.57);
    w.stamp(0, 12 - j * 6, 5);
  }
  for (const s of [-1, 1]) {
    w.wall(9.8 * s, 9, 6.2, 0.19, 3.28, plaster);
    w.wall(6.7 * s, 5.62, 0.2, 6.94, 3.28, plaster);
    w.sign(
      s < 0 ? "ИНГАЛЯТОРИЙ" : "МАССАЖ",
      6.57 * s,
      2.26,
      3.4,
      2.19,
      0.43,
      "#885731",
      "#ffdfab",
      (-s * Math.PI) / 2,
    );
    w.wall(9.23 * s, 5.51, 1.15, 2.75, 0.65, "#a4b8ac");
    w.box(9.23 * s, 0.74, 6.35, 1.1, 0.16, 0.81, plaster);
  }
  w.sounds.push(["music", 0, 4, -17]);
}
