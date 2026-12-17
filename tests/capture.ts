// Dev-only still image harness, loaded by tests/capture.py through Vite.
import { Display } from "../src/rendering/render";
import { loadAssets } from "../src/materials/surfaces";
import { createWorld } from "../src/levels";

export async function setup() {
  await loadAssets();
  document.querySelector("main")!.hidden = true;
  document.getElementById("cover")!.hidden = true;
  const screen = new Display();
  let w: ReturnType<typeof createWorld>;
  return (id: number, reverse: boolean) => {
    w?.dispose();
    w = createWorld(id, 412);
    w.scene.add(screen.camera);
    screen.renderer.shadowMap.needsUpdate = true;
    screen.camera.position.set(...w.spawn);
    screen.camera.position.y += 1.61;
    screen.camera.rotation.set(id === 3 ? 0.15 : -0.055, w.yaw, 0, "YXZ");
    if (reverse) {
      screen.camera.position.set(id === 2 ? -5 : 0, 1.64, id === 0 ? -14 : -7);
      screen.camera.rotation.y = Math.PI + 0.29;
    }
    w.updates.forEach((f) => f(0, 0));
    screen.draw(w);
    return screen.renderer.info.render;
  };
}

export { createWorld, loadAssets };
