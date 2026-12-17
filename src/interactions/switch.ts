import { Vector3 } from "three";
import { World } from "../world/world";
import { tr } from "../save/state";
export function lightSwitch(w: World, x: number, z: number) {
  w.box(x, 1.26, z, 0.18, 0.23, 0.09, "#f1e7d4");
  w.box(x, 1.26, z + 0.06, 0.1, 0.13, 0.04, w.glow("#e9b556"));
  w.actions.push({
    at: new Vector3(x, 1.26, z + 0.1),
    label: () => tr("Свет", "Lights"),
    use: () => w.setDark(w.power.value === 1),
  });
}
