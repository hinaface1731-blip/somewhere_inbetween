import type { World } from "../world/world";
import type { Vector3 } from "three";

// Cross only within the repeated portion of a module. Neither a reload nor
// a yaw change is needed. The front path always remains available.
export function wrap(w: World, p: Vector3) {
  if (w.id === 0 && Math.abs(p.x) > 27.6 && Math.abs(p.z) < 1.5)
    p.x -= Math.sign(p.x) * 55;
  if (w.id === 10 && p.z > 29) p.z -= 28;
  if (w.id === 17 && p.z > 23.75) p.z -= 15.4;
}
