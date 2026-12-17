import * as T from "three";
import { createWorld } from "../levels";
import type { World, Gate } from "../world/world";
import type { Display } from "../rendering/render";
import type { Player } from "../player/controller";
import { cfg } from "../save/state";

// Render only the nearest open connection, never recursively. The opening
// samples screen coordinates so the next room moves with the player's head.
export class Portal {
  private next?: World;
  private gate?: Gate;
  private camera = new T.PerspectiveCamera();
  private buffer = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
  private panel = new T.Mesh(
    new T.PlaneGeometry(1.63, 2.52),
    new T.ShaderMaterial({
      uniforms: { view: { value: this.buffer.texture } },
      vertexShader: `varying vec4 screen;
 void main(){screen=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=screen;}`,
      fragmentShader: `varying vec4 screen;uniform sampler2D view;
 void main(){gl_FragColor=texture2D(view,screen.xy/screen.w*.5+.5);}`,
    }),
  );
  release() {
    this.panel.removeFromParent();
    this.next?.dispose();
    this.next = undefined;
    this.gate = undefined;
    this.buffer.dispose();
  }
  take(id: number) {
    const scene = this.next?.id === id ? this.next : undefined;
    if (scene) this.next = undefined;
    this.release();
    return scene;
  }
  update(w: World, p: Player, s: Display, dt: number) {
    const g = w.gates
      .filter((b) => b.open)
      .sort((a, b) => Math.abs(a.x - p.pos.x) - Math.abs(b.x - p.pos.x))[0];
    if (!g || Math.hypot(g.x - p.pos.x, g.z - p.pos.z) > 6) {
      if (this.next) this.release();
      return;
    }
    if (g !== this.gate) {
      this.release();
      this.gate = g;
      this.next = createWorld(g.to, w.seed);
      this.panel.position.set(g.x, g.y + 1.23, g.z - 1.26);
      w.scene.add(this.panel);
      s.renderer.shadowMap.needsUpdate = true;
    }
    const next = this.next!;
    if (Math.cos(p.yaw) < -0.1) return;
    this.camera.copy(s.camera, false);
    this.camera.rotation.set(p.pitch, p.yaw + next.yaw, 0, "YXZ");
    const offset = new T.Vector3(
      p.pos.x - g.x,
      p.pos.y + p.eye - g.y,
      p.pos.z - g.z + 1.22,
    );
    offset.applyAxisAngle(new T.Vector3(0, 1, 0), next.yaw);
    this.camera.position.set(...next.spawn).add(offset);
    const width = [256, 512, 768][cfg.quality];
    this.buffer.setSize(width, Math.round(width / s.camera.aspect));
    next.time.value += dt;
    next.updates.forEach((f) => f(next.time.value, dt));
    s.renderer.setRenderTarget(this.buffer);
    s.renderer.render(next.scene, this.camera);
    s.renderer.setRenderTarget(null);
  }
}
