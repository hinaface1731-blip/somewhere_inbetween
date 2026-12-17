import * as T from "three";
import { World } from "../world/world";
import { tr } from "../save/state";
import { routes } from "../generation/layout";
export function gate(
  w: World,
  x: number,
  z: number,
  title: string,
  y = 0,
  lift = false,
) {
  const index = w.gates.length,
    to = routes[w.id][index];
  const color = lift ? "metal:#a7a291" : "paint:#67786f";
  const block = w.block(x, z, 1.52, 0.15, y, y + 2.42);
  for (const s of [-1, 1]) {
    w.wall(x + s * 0.81, z, 0.14, 0.42, 2.54, "#3a3933", y);
    w.wall(x + s * 0.83, z - 1.6, 0.18, 3.2, 2.8, "cement", y);
  }
  w.box(x, y + 2.5, z, 1.71, 0.19, 0.36, "#413e34");
  w.box(x, y + 2.52, z - 1.7, 1.55, 0.1, 3.4, "#1d211e");
  w.box(x, y - 0.05, z - 1.6, 1.6, 0.1, 3.3, "#222321");
  w.wall(x, z - 3.1, 1.6, 0.2, 2.5, "#0c0f0d", y);
  w.sign(
    title,
    x,
    y + 2.53,
    z + 0.2,
    1.56,
    0.31,
    lift ? "#211e1a" : "#286249",
    lift ? "#ffb96a" : "#f9ffdd",
  );
  const door = new T.Group();
  door.position.set(x - 0.75, y, z);
  function part(
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number,
    m: string,
  ) {
    const mesh = new T.Mesh(new T.BoxGeometry(d, e, f), w.mat(m));
    mesh.position.set(a, b, c);
    door.add(mesh);
  }
  part(0.75, 1.2, 0, 1.5, 2.4, 0.09, color);
  part(lift ? 0.75 : 1.28, 1, 0.08, 0.04, lift ? 2 : 0.36, 0.1, "metal");
  if (!lift) {
    part(0.75, 1.75, 0.05, 0.85, 0.58, 0.02, "#313b37");
    part(0.75, 1.75, 0.063, 0.76, 0.49, 0.01, "#85978e");
  }
  w.scene.add(door);
  const g = {
    x,
    y,
    z,
    to,
    open: false,
    toggle() {
      g.open = !g.open;
    },
  };
  w.gates.push(g);
  w.actions.push({
    at: new T.Vector3(x, y + 1.35, z + 0.12),
    label: () =>
      lift
        ? tr("Вызвать лифт", "Call lift")
        : g.open
          ? tr("Закрыть", "Close")
          : tr("Открыть", "Open"),
    use: g.toggle,
  });
  let t = 0;
  w.updates.push((_, dt) => {
    t = T.MathUtils.clamp(t + dt * (g.open ? 1.45 : -1.45), 0, 1);
    if (lift) door.scale.x = 1 - t * 0.98;
    else door.rotation.y = t * 1.56;
    (block as import("../player/controller").Rect).disabled = t > 0.81;
  });
}
export function crossing(
  gates: { x: number; y: number; z: number; to: number; open: boolean }[],
  x: number,
  y: number,
  z: number,
) {
  return gates.find(
    (g) =>
      g.open &&
      Math.abs(g.x - x) < 0.62 &&
      z < g.z - 1.22 &&
      z > g.z - 3 &&
      Math.abs(y - g.y) < 1,
  )?.to;
}
export function exitWall(
  w: World,
  z: number,
  width: number,
  h: number,
  mat: string,
  labels: string[],
  offset = 6,
  y = 0,
) {
  const xs = labels.length === 1 ? [0] : [-offset, offset];
  let last = -width / 2;
  xs.forEach((x, i) => {
    w.wall((last + x - 0.8) / 2, z, x - 0.8 - last, 0.32, h, mat, y);
    w.wall(x, z, 1.6, 0.3, h - 2.42, mat, y + 2.42);
    gate(w, x, z, labels[i], y, labels[i].includes("▲"));
    last = x + 0.8;
  });
  w.wall((last + width / 2) / 2, z, width / 2 - last, 0.32, h, mat, y);
}
