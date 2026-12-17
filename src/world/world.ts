import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { canvas, texture, sizes, surface } from "../materials/surfaces";
import { random } from "../generation/layout";
import { type Rect, type Ground } from "../player/controller";
import { cfg } from "../save/state";

export type Finish = string | T.Material;
type V = [number, number, number];
type Action = { at: T.Vector3; label: () => string; use: () => void };
export type Gate = {
  x: number;
  y: number;
  z: number;
  to: number;
  open: boolean;
  toggle: () => void;
};
export class World {
  scene = new T.Scene();
  boxes: Rect[] = [];
  actions: Action[] = [];
  gates: Gate[] = [];
  updates: ((t: number, dt: number) => void)[] = [];
  lod: ((eye: T.Vector3) => void)[] = [];
  cleanup: (() => void)[] = [];
  sounds: [string, number, number, number][] = [];
  spawn: V = [0, 0, 12];
  yaw = 0;
  ground: Ground = () => 0;
  upper = false;
  water = -99;
  foot = "stone";
  weather = "inside";
  maps = new Map<string, T.Material>();
  private batches = new Map<T.Material, T.BufferGeometry[]>();
  private mask = canvas(1024);
  private light = new T.CanvasTexture(this.mask.canvas);
  time = { value: 0 };
  power = { value: 1 };
  sun = new T.DirectionalLight();
  hemi = new T.HemisphereLight();
  lamps = new T.Group();
  rand: () => number;
  constructor(
    public id: number,
    public seed: number,
  ) {
    this.rand = random(seed + id * 173);
    this.mask.fillStyle = "#929292";
    this.mask.fillRect(0, 0, 1024, 1024);
    this.mask.translate(512, 512);
    this.mask.scale(10, 10);
    this.light.flipY = false;
    this.scene.add(this.hemi, this.sun, this.sun.target, this.lamps);
    this.cleanup.push(() => {
      this.sun.shadow.dispose();
      this.light.dispose();
    });
  }
  mood(
    fog: number,
    density: number,
    sky: number,
    power: number,
    sun: number,
    intensity: number,
    dir: V = [12, 15, 7],
  ) {
    this.scene.background = new T.Color(fog);
    this.scene.fog = new T.FogExp2(fog, density);
    this.hemi.color.set(sky);
    this.hemi.groundColor.set(this.weather === "outside" ? 0x9996ac : 0xe6d6c6);
    this.hemi.intensity = power;
    this.sun.color.set(sun);
    this.sun.intensity = intensity;
    this.sun.position.set(...dir);
    this.sun.castShadow = !!cfg.shadows && intensity > 0;
    this.sun.shadow.normalBias = 0.023;
    this.sun.shadow.bias = -0.00015;
    this.sun.shadow.mapSize.setScalar(cfg.shadows === 2 ? 2048 : 1024);
    const s = this.weather === "outside" ? 29 : 19;
    Object.assign(this.sun.shadow.camera, {
      left: -s,
      right: s,
      top: s,
      bottom: -s,
      near: 0.1,
      far: 90,
    });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.position.normalize().multiplyScalar(44);
  }
  setDark(dark: boolean) {
    this.power.value = dark ? 0.16 : 1;
    this.lamps.visible = !dark;
  }
  stamp(
    x: number,
    z: number,
    r: number,
    color = "rgba(255,244,197,.86)",
    d = r,
  ) {
    const c = this.mask;
    c.save();
    c.translate(x, z);
    c.scale(r, d);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  shade(x: number, z: number, w: number, d: number) {
    const c = this.mask;
    c.save();
    c.shadowBlur = 7;
    c.fillStyle = "#08060462";
    c.shadowColor = "#080609ee";
    c.shadowOffsetX = 1;
    c.fillRect(x - w / 2, z - d / 2, w, d);
    c.restore();
  }
  mat(key: Finish) {
    if (typeof key !== "string") return key;
    if (!this.maps.has(key)) {
      const [name, tint] = key.split(":");
      const map = surface(name);
      const metal = name === "metal";
      const m = new T.MeshStandardMaterial({
        color: tint || (name.startsWith("#") ? name : "#ffffff"),
        map: map || null,
        roughness: metal ? 0.19 : ["tile", "stone"].includes(name) ? 0.25 : 0.8,
        metalness: metal ? 0.64 : 0,
      });
      m.userData.size = sizes[name] || 2.5;
      m.onBeforeCompile = (s) => {
        s.uniforms.roomLight = { value: this.light };
        s.uniforms.seconds = this.time;
        s.uniforms.power = this.power;
        s.vertexShader =
          "varying vec3 site;\n" +
          s.vertexShader.replace(
            "#include <project_vertex>",
            `
 vec4 at=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 at=instanceMatrix*at;
 #endif
 site=(modelMatrix*at).xyz;
 #include <project_vertex>`,
          );
        s.fragmentShader =
          "varying vec3 site;uniform sampler2D roomLight; uniform float seconds,power;\n" +
          s.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
 vec3 lightField=texture2D(roomLight,site.xz/102.4+.5).rgb;
 float nearBase=1.-.50*exp(-abs(site.y)*6.)*(1.-abs(inverseTransformDirection(normal,viewMatrix).y));
 outgoingLight*=mix(lightField*lightField*2.7,lightField*1.68,smoothstep(.15,2.,site.y))*nearBase;
 ${name === "carpet" ? "outgoingLight*=3.7;" : ""}
 ${this.id === 0 ? "outgoingLight*=.52+.58*smoothstep(.0,3.2,site.y);" : ""}
 ${this.weather === "outside" ? "outgoingLight+=vec3(.23,.105,.032)*smoothstep(.59,.98, lightField.r)*max(.0,1.-site.y*.27);" : ""}

 ${
   this.id === 2
     ? `
 vec2 u=(site.xz+site.y*.54)*4.;
 float ripple=sin(u.x+sin(u.y*1.6+seconds)+seconds*.68)+cos(u.y+sin(u.x*1.37-seconds*.45));
 float k=pow(max(0.,1.-abs(ripple)*.96),5.);
 outgoingLight+=vec3(.32,.68,.59)*k*(.022+.24*exp(-abs(site.y)*1.3))*mix(.18,1.,smoothstep(-6.,-3.,site.x));
 if(site.y<-.12)outgoingLight*=vec3(.23,.82,.9);
 `
     : ""
 }
 ${metal ? `vec3 rv=reflect(normalize(site-cameraPosition),inverseTransformDirection(normal,viewMatrix));outgoingLight+=vec3(.8,.88,.88)*(.04+.23*max(rv.y,0.)+pow(abs(sin(rv.y*6.)),21.))*mix(.32,1.,power);` : ""}
 outgoingLight*=power;
 #include <opaque_fragment>`,
          );
      };
      m.customProgramCacheKey = () =>
        String(this.id) + metal + (name === "carpet");
      this.maps.set(key, m);
    }
    return this.maps.get(key)!;
  }
  glow(color: string, intensity = 1) {
    const key = "glow" + color + intensity;
    if (!this.maps.has(key))
      this.maps.set(
        key,
        new T.MeshBasicMaterial({
          color: new T.Color(color).multiplyScalar(intensity),
        }),
      );
    return this.maps.get(key)!;
  }
  glass() {
    if (!this.maps.has("glass"))
      this.maps.set(
        "glass",
        new T.MeshStandardMaterial({
          color: 0xadd7db,
          transparent: true,
          opacity: 0.25,
          roughness: 0.16,
          depthWrite: false,
        }),
      );
    return this.maps.get("glass")!;
  }
  block(x: number, z: number, w: number, d: number, lo = 0, hi = 4) {
    const b = { x, z, w, d, lo, hi };
    this.boxes.push(b);
    return b;
  }
  batch(g: T.BufferGeometry, finish: Finish) {
    const m = this.mat(finish);
    if (!this.batches.has(m)) this.batches.set(m, []);
    this.batches.get(m)!.push(g.index ? g.toNonIndexed() : g);
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: Finish,
    solid = false,
    rot = 0,
  ) {
    const m = this.mat(finish),
      g = new T.BoxGeometry(w, h, d);
    if (m.userData.size) {
      const uv = g.attributes.uv;
      for (let i = 0; i < 24; i++)
        uv.setXY(
          i,
          (uv.getX(i) * (i < 8 ? d : w)) / m.userData.size,
          (uv.getY(i) * (i >= 8 && i < 16 ? d : h)) / m.userData.size,
        );
    }
    this.batch(g.rotateY(rot).translate(x, y, z), m);
    if (solid) {
      const a = Math.abs(Math.cos(rot)),
        b = Math.abs(Math.sin(rot));
      this.block(x, z, w * a + d * b, d * a + w * b, y - h / 2, y + h / 2);
      if (y - h / 2 < 0.12) this.shade(x, z, w, d);
    }
  }
  wall(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    finish: Finish,
    y = 0,
  ) {
    this.box(x, y + h / 2, z, w, h, d, finish, true);
  }
  cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    finish: Finish,
    solid = false,
    top = r,
    n = 24,
  ) {
    const g = new T.CylinderGeometry(top, r, h, n);
    const uv = g.attributes.uv,
      size = this.mat(finish).userData.size || 1;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getX(i) * 6.28 * r) / size, (uv.getY(i) * h) / size);
    this.batch(g.translate(x, y, z), finish);
    if (solid) {
      this.block(x, z, r * 1.8, r * 1.8, y - h / 2, y + h / 2);
      this.shade(x, z, 2 * r, 2 * r);
    }
  }
  rod(a: V, b: V, r: number, finish: Finish) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      v = q.clone().sub(p);
    const g = new T.CylinderGeometry(r, r, v.length(), 10).applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.normalize(),
      ),
    );
    this.batch(g.translate(...p.lerp(q, 0.5).toArray()), finish);
  }
  sign(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg = "#224747",
    fg = "#fff5d5",
    angle = 0,
  ) {
    const key = [text, bg, fg, w, h].join();
    if (!this.maps.has(key)) {
      const c = canvas(768, Math.max(32, Math.round((768 * h) / w))),
        cy = c.canvas.height;
      c.fillStyle = bg;
      c.fillRect(0, 0, 768, cy);
      c.fillStyle = fg;
      c.font = "bold " + cy * 0.59 + "px Arial";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, 384, cy * 0.54, 720);
      const t = texture(c);
      this.cleanup.push(() => t.dispose());
      this.maps.set(key, new T.MeshBasicMaterial({ map: t }));
    }
    this.batch(
      new T.PlaneGeometry(w, h).rotateY(angle).translate(x, y, z),
      this.maps.get(key)!,
    );
  }
  finish() {
    for (const [m, gs] of this.batches) {
      const mesh = new T.Mesh(mergeGeometries(gs), m);
      mesh.castShadow = !m.transparent && m instanceof T.MeshStandardMaterial;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    }
    this.batches.clear();
    this.light.needsUpdate = true;
    const bulbs = this.lamps.children.filter((o) => o instanceof T.Mesh);
    if (bulbs.length) {
      const batch = new T.InstancedMesh(
        bulbs[0].geometry,
        bulbs[0].material,
        bulbs.length,
      );
      bulbs.forEach((b, i) => {
        b.updateMatrix();
        batch.setMatrixAt(i, b.matrix);
        this.lamps.remove(b);
        if (i) b.geometry.dispose();
      });
      this.lamps.add(batch);
    }
  }
  dispose() {
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh && !o.userData.shared) o.geometry.dispose();
      if (o instanceof T.InstancedMesh) o.dispose();
    });
    this.maps.forEach((m) => m.dispose());
    this.cleanup.forEach((f) => f());
  }
}
