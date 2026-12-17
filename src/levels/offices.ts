import { World } from "../world/world";
import { offices as plan } from "../generation/layout";
import { lamp } from "../assets/props";
import { exitWall } from "../portals/gate";
import { lightSwitch } from "../interactions/switch";
export function offices(w: World) {
  const paper = "paper:#e6ce7b";
  w.spawn = [1.55, 0, 16.3];
  w.yaw = 0.36;
  w.foot = "carpet";
  w.mood(0xc9ae61, 0.034, 0xfff6bd, 1.85, 0, 0);
  w.box(0, -0.12, 0, 44, 0.24, 40, "carpet:#fff0bf");
  w.box(0, 3.25, 0, 44, 0.2, 40, "ceiling");
  w.wall(0, 20, 44, 0.3, 3.15, paper);
  for (const s of [-1, 1]) {
    for (const sign of [-1, 1]) {
      w.wall(s * 22, sign * 10.64, 0.32, 18.72, 3.15, paper);
      w.wall(s * 28, sign * 1.35, 12.32, 0.16, 3.15, paper);
    }
    w.box(s * 28, -0.12, 0, 12, 0.24, 2.7, "carpet:#fff0bf");
    w.box(s * 28, 3.25, 0, 12, 0.2, 2.7, "ceiling");
    w.wall(s * 34, 0, 0.24, 2.7, 3.15, paper);
    for (const n of [24, 28, 32]) lamp(w, n * s, 0, 3.15, n !== 28);
  }
  exitWall(w, -20, 44, 3.15, paper, ["ВЫХОД  →", "СЛУЖЕБНЫЙ"], 8.7);
  for (const { x, z, w: a, d: b } of plan(w.seed)) {
    w.wall(x, z, a, b, 3.15, paper);
    w.box(x, 0.076, z, a + 0.04, 0.15, b + 0.04, "wood:#948063");
    w.box(x, 3.09, z, a + 0.04, 0.1, b + 0.04, "#b9a784");
    if (w.rand() < 0.23)
      w.box(x, 0.36, z + b / 2 + 0.011, 0.16, 0.095, 0.028, "#e3ce9c");
  }
  for (let i = -4; i <= 4; i++)
    for (let j = -5; j <= 5; j++) {
      const x = i * 4.8 + 0.6,
        z = j * 3.6 + 0.3;
      lamp(w, x, z, 3.15, w.rand() > 0.24);
    }
  for (const x of [-21.8, 21.8])
    for (const s of [-1, 1])
      w.box(x, 0.08, 10.64 * s, 0.08, 0.16, 18.72, "#8a7047");
  // One loose panel flickers after a long, irregular interval.
  const loose = w.lamps.children.at(-1)!;
  w.scene.add(loose);
  let next = 19 + w.rand() * 23;
  w.updates.push((t) => {
    if (t < next) {
      loose.visible = w.power.value === 1;
      return;
    }
    loose.visible = w.power.value === 1 && t - next >= 0.09 && t - next <= 0.17;
    if (t > next + 0.27) {
      loose.visible = w.power.value === 1;
      next = t + 28 + w.rand() * 34;
    }
  });
  for (const x of [-12, 0, 12]) {
    w.box(x, 1.53, -19.79, 0.68, 0.87, 0.13, "metal:#919080");
    w.sign("⚠  220 В", x, 1.53, -19.718, 0.42, 0.18, "#c7ab52", "#382e29");
  }
  lightSwitch(w, -7.45, -19.74);
  w.sounds.push(["buzz", 1, 3, 9], ["buzz", -7, 3, -12]);
  if (w.seed % 5 === 0) {
    w.wall(16, -17, 2, 0.8, 0.42, "wood");
    w.sign("БЮРО НАХОДОК", 16, 1.6, -19.81, 2.3, 0.34);
  }
}
