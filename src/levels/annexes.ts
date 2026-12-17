import * as T from "three";
import { World } from "../world/world";
import {
  chair,
  desk,
  lamp,
  plant,
  plaster,
  seat,
  shell,
  steel,
  wood,
} from "../assets/props";
import { clock, hall } from "./institutions";
import { exitWall } from "../portals/gate";
import { lightSwitch } from "../interactions/switch";
import { dusk, streetlamp, woodland } from "../assets/outside";
import { garage, swing } from "./neighborhood";

export function maze(w: World) {
  w.foot = "carpet";
  w.spawn = [0, 0, 13];
  w.mood(0xc28870, 0.036, 0xe8ecff, 1.52, 0, 0);
  shell(w, 26, 32, 4.2, "paper", "carpet:#8aacc5");
  const pads = ["#ae4445", "#d6ae47", "#388988", "#395c91"];
  for (let j = 0; j < 6; j++) {
    const z = 9 - j * 4;
    const side = j % 2 ? 1 : -1;
    for (const sign of [-1, 1]) {
      const length = sign === side ? 7 : 4;
      for (let k = 0; k < length; k++) {
        const x = sign * (12 - k * 1.95);
        w.cyl(x, 1.33, z, 0.135, 2.66, pads[(j + k) % 4], true);
        if (k === length - 1) break;
        const end = x - sign * 1.95;
        w.block((x + end) / 2, z, 1.97, 0.2, 0, 2.7);
        for (const y of [0.15, 2.6])
          w.rod([x, y, z], [end, y, z], 0.13, pads[(k + 1) % 4]);
        for (let l = 0; l <= 9; l++) {
          const a = x - sign * 0.195 * l;
          w.rod([a, 0.2, z], [a, 2.5, z], 0.011, "#d7c6a9");
          w.rod(
            [x, 0.25 + l * 0.25, z],
            [end, 0.25 + l * 0.25, z],
            0.011,
            "#d7c6a9",
          );
        }
      }
      lamp(w, sign * 4, z, 4.2);
    }
  }
  for (let i = 0; i < 145; i++)
    w.batch(
      new T.SphereGeometry(0.103, 10, 7).translate(
        4 + w.rand() * 6,
        0.11,
        11 + w.rand() * 3,
      ),
      pads[i % 4],
    );
  exitWall(w, -16, 26, 4.2, "paper", ["ВЫХОД", "КАРУСЕЛЬ"], 5);
  w.sounds.push(["music", -11, 2, -14]);
}
export function passage(w: World) {
  w.mood(0x8c9996, 0.042, 0xe5f7ea, 1.12, 0, 0);
  w.spawn = [0.8, 0, 21];
  shell(w, 10, 48, 2.83, "tile", "cement", "shutter");
  const stalls = [
    "КНИГИ",
    "РЕМОНТ ЧАСОВ",
    "ЦВЕТЫ",
    "CD   DVD",
    "БАТАРЕЙКИ",
    "ПЕЧАТЬ",
    "СВЯЗЬ",
    "ЗОНТЫ",
    "ПИРОЖКИ",
  ];
  for (let i = 0; i < 9; i++) {
    const z = 19 - i * 4.85;
    lamp(w, 0, z, 2.83, i !== 4);
    for (const s of [-1, 1]) {
      const a = (-s * Math.PI) / 2;
      w.wall(s * 4.25, z, 1.28, 4.79, 2.77, "tile:#829a90");
      w.box(
        s * 3.59,
        1.48,
        z,
        0.06,
        1.26,
        4.38,
        w.rand() > 0.48 ? "shutter:#989890" : "#364646",
      );
      w.sign(
        stalls[(i + 2 + s) % 9],
        s * 3.53,
        2.38,
        z,
        4,
        0.46,
        s === 1 ? "#335272" : "#8e3928",
        "#fff3c9",
        a,
      );
      w.box(s * 3.54, 0.85, z, 0.37, 0.1, 4.48, steel);
    }
    if (i % 3 === 0) {
      w.box(0, 2.5, z - 2.1, 2.5, 0.4, 0.14, "#32332d");
      w.sign("М   ↑   К ПОЕЗДАМ", 0, 2.48, z - 2, 2.41, 0.34, "#1c344b");
    }
  }
  exitWall(w, -24, 10, 2.83, "tile", ["ВОКЗАЛ", "ТЦ"], 1.8);
  w.sounds.push(["motor", 4, 1, -17], ["buzz", 0, 2, 11]);
}
export function station(w: World) {
  w.mood(0xe4c6a3, 0.027, 0xffecc9, 1.55, 0xffc692, 3.8, [16, 8, 7]);
  hall(w, 26, 36, 8.8, "stone");
  w.spawn = [0, 0, 15];
  for (const s of [-1, 1]) {
    for (let z = -10; z <= 12; z += 4.5) {
      seat(w, s * 3, z);
      seat(w, s * 5, z);
      seat(w, s * 7, z);
      w.cyl(s * 9.38, 4.4, z, 0.38, 8.8, "stone", true);
    }
    for (let j = 0; j < 3; j++) {
      w.wall(s * (4 + j * 2.7), -16.5, 2.66, 1.75, 3.24, plaster);
      w.sign(
        "КАССА  " + (j + 1),
        s * (4 + j * 2.7),
        2.56,
        -15.57,
        2.53,
        0.43,
        "#394e6d",
      );
      w.box(s * (4 + j * 2.7), 1.68, -15.54, 1.72, 0.92, 0.07, "#202727");
    }
  }
  w.box(0, 5.45, -9.6, 11, 2.4, 0.32, "#202020");
  [
    "ОТПРАВЛЕНИЕ     ПУТЬ",
    "18:42    МОСКВА        2",
    "19:07    ТВЕРЬ           1",
    "20:14    БОЛОГОЕ     3",
  ].forEach((line, i) =>
    w.sign(line, 0, 6.21 - i * 0.52, -9.42, 8.67, 0.51, "#202020", "#eab562"),
  );
  for (const s of [-1, 1]) w.cyl(s * 4.5, 7.63, -9.6, 0.045, 2.41, steel);
  clock(w, 0, 3.5, -17.72);
  exitWall(w, -18, 26, 8.8, plaster, ["К ПУТЯМ", "В ГОРОД"], 1.42);
  w.sounds.push(["road", 8, 3, -14], ["music", -11, 6, 9]);
}
export function hotel(w: World) {
  w.foot = "carpet";
  w.spawn = [0, 0, 20];
  w.mood(0x644539, 0.065, 0xffdca9, 1.44, 0, 0);
  shell(w, 5, 84, 3.16, "paper:#d4be9e", "carpet:#cb7458");
  for (const s of [-1, 1]) {
    w.box(s * 1.66, 0.018, 0, 0.063, 0.03, 84, "#ddaf6b");
    w.box(s * 2.31, 0.1, 0, 0.08, 0.2, 84, wood);
    for (let j = 0; j < 19; j++) {
      const z = 36 - j * 4,
        x = s * 2.29;
      w.wall(x, z, 0.15, 1.27, 2.54, "wood:#a07b56");
      w.box(x - s * 0.09, 1, z + 0.41, 0.11, 0.08, 0.22, steel);
      w.sign(
        "№ " + (201 + j * 2 + (s + 1) / 2),
        s * 2.18,
        1.61,
        z,
        0.51,
        0.22,
        "#745736",
        "#f1cd83",
        (-s * Math.PI) / 2,
      );
      w.cyl(x - s * 0.23, 2.01, z - 1.11, 0.15, 0.46, w.glow("#ffce80", 2));
      w.stamp(x, z - 1.1, 2.71, "rgba(255,200,119,.86)");
    }
  }
  for (let j = -5; j <= 5; j++) lamp(w, 0, j * 7, 3.16, w.rand() > 0.54);
  exitWall(w, -42, 5, 3.16, "paper", ["▲  13", "ПОЖАРНЫЙ"], 1.12);
  w.sounds.push(["music", 2, 1, -19]);
}
export function auditorium(w: World) {
  const film = w.id === 12;
  w.foot = film ? "carpet" : "wood";
  w.mood(0x5a3732, 0.031, 0xffd5a5, film ? 0.74 : 1.32, 0, 0);
  shell(
    w,
    28,
    40,
    9,
    "paper:#965548",
    film ? "carpet:#ab5948" : "wood",
    "paint",
  );
  w.spawn = [0.4, 0, 16];
  w.wall(0, -14, 18, 8, 0.95, wood);
  if (film) {
    w.box(0, 4.6, -16.46, 15, 6.8, 0.22, "#2c221e");
    w.box(0, 4.6, -16.32, 14.4, 6.29, 0.04, w.glow("#e4e6d7", 0.78));
    for (let i = -5; i <= 5; i++)
      for (let j = 0; j < 11; j++)
        for (const s of [-1, 1]) {
          const x = s * (1.68 + 0.86 * j),
            z = i * 1.68;
          w.wall(x, z, 0.71, 0.64, 0.53, "paint:#882226");
          w.box(x, 0.83, z + 0.24, 0.71, 0.79, 0.19, "paint:#ae4341");
          for (const d of [-1, 1])
            w.box(x + d * 0.36, 0.59, z, 0.09, 0.16, 0.66, wood);
        }
    w.stamp(0, -9, 12, "rgba(188,220,255,.92)");
  } else {
    w.sign(
      "Д О М     К У Л Ь Т У Р Ы",
      0,
      5,
      -18.96,
      12,
      1.18,
      "#782933",
      "#eed284",
    );
    for (let j = 0; j < 4; j++)
      for (const s of [-1, 1]) {
        desk(w, s * 8, j * 4 - 7, 2.45);
        chair(w, s * 8, j * 4 - 6.14);
      }
    w.cyl(0, 7, 0, 0.018, 4, steel);
    w.batch(new T.SphereGeometry(0.82, 32, 23).translate(0, 5, 0), "mosaic");
    w.stamp(0, 0, 11);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      w.cyl(s * (7.51 + i * 0.33), 4.6, -13, 0.31, 8.7, "paint:#9d2a35");
    for (let j = -4; j <= 4; j++) {
      w.cyl(s * 13.47, 2.6, j * 4, 0.26, 0.81, w.glow("#ffbd78", 2));
      w.stamp(s * 13, j * 4, 4);
    }
  }
  exitWall(w, -20, 28, 9, "paper", ["СЦЕНА", "ФОЙЕ"], 11.88);
  w.sounds.push([film ? "motor" : "music", 0, 3, film ? 16 : -17]);
}
export function village(w: World) {
  const camp = w.id === 15,
    garages = w.id === 17;
  dusk(w);
  w.spawn = [0, 0, 20];
  w.box(0, -0.17, 0, 100, 0.32, 100, garages ? "cement" : "grass");
  w.box(0, -0.1, 0, 7, 0.2, 76, "asphalt");
  const trees = [];
  for (const s of [-1, 1]) {
    w.block(s * 17, 0, 0.1, 74);
    for (let j = garages ? -2 : 0; j < 6; j++) {
      const z = 20 - j * 7.7;
      if (j % 2 === 0) streetlamp(w, s * 3.51, z);
      if (garages) {
        for (const i of [0, 1, 2])
          garage(w, s * (5.2 + i * 3.45), z, 3 * (j + 2) + i);
      } else {
        const x = s * (camp ? 10 : 9 + w.rand() * 2);
        w.wall(x, z, 6, 4.6, 3, camp ? "wood:#9c735a" : "shutter:#82af9b");
        w.batch(
          new T.ConeGeometry(5.2, 2.51, 4)
            .rotateY(Math.PI / 4)
            .translate(x, 4.19, z),
          "paint:#983e2d",
        );
        for (const i of [-1.87, 1.87]) {
          w.box(
            x + i,
            1.65,
            z + 2.32,
            1.4,
            1.29,
            0.09,
            w.rand() > 0.65 ? w.glow("#f5af67", 2) : "#304047",
          );
          w.box(x + i, 1.65, z + 2.4, 0.061, 1.36, 0.1, plaster);
        }
        w.box(x, 1.13, z + 2.36, 1.18, 2.25, 0.12, wood);
        w.sign(
          camp ? "ОТРЯД " + (j + 1) : "ул. Летняя, " + (j + 1),
          x,
          2.61,
          z + 2.44,
          1.7,
          0.28,
        );
        if (!camp)
          for (let k = 0; k < 19; k++)
            w.wall(s * 4.9, z - 2.5 + k * 0.25, 0.13, 0.18, 1.18, "wood");
        else if (!j) swing(w, s * 5.7, z - 4);
      }
    }
    for (let i = 0; i < 42; i++)
      trees.push([s * (14 + 12 * w.rand()), w.rand() * 60 - 30]);
  }
  woodland(w, trees);
  w.block(0, garages ? 36 : 26, 35, 0.1);
  exitWall(
    w,
    -26,
    34,
    3.17,
    garages ? "cement" : "wood",
    camp
      ? ["ТИХИЙ ЧАС", "ПЛЯЖ"]
      : garages
        ? ["№  2007", "ПЕРЕХОД"]
        : ["К ГАРАЖАМ", "К ПАРКУ"],
    2.2,
  );
}
export function club(w: World) {
  w.mood(0x42435c, 0.041, 0xc3caff, 0.87, 0, 0);
  shell(w, 18, 26, 3.2, "paper:#8f9eae", "lino");
  w.spawn = [0, 0, 11];
  w.yaw = -0.28;
  for (let j = 0; j < 6; j++) {
    const z = 7 - j * 3;
    lamp(w, 0, z, 3.2, j % 2 === 0);
    for (const sign of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = sign * (2.5 + i * 1.9);
        desk(w, x, z, 1.87);
        chair(w, x, z + 0.94, 1, "#363846");
        w.box(x, 1.13, z, 0.74, 0.62, 0.55, "#c7c2b9");
        w.box(x, 0.81, z + 0.43, 0.69, 0.07, 0.19, "#dedace");
        w.box(x + 0.62, 1.13, z, 0.32, 0.72, 0.56, "#aaaaa6");
        w.box(x + 0.62, 1.28, z + 0.3, 0.24, 0.057, 0.02, "#272728");
        const on = w.rand() > 0.32;
        w.sign(
          on ? "Добро пожаловать" : " ",
          x,
          1.13,
          z + 0.284,
          0.63,
          0.49,
          on ? "#3259ac" : "#111326",
        );
        if (on) w.stamp(x, z + 0.34, 2, "rgba(67,133,255,.98)");
      }
  }
  w.sign("ИНТЕРНЕТ    •    30 РУБ / ЧАС", 0, 2.6, -12.76, 5, 0.5, "#263568");
  plant(w, 7, -11);
  exitWall(w, -13, 18, 3.2, plaster, ["СЕРВЕРНАЯ", "ВЫХОД"], 4.8);
  lightSwitch(w, 3.5, -12.72);
  w.sounds.push(["motor", 2, 2, 6], ["music", -5, 1, -10]);
}
