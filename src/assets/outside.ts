import * as T from "three";
import { World } from "../world/world";
import { canvas, texture } from "../materials/surfaces";
import { steel } from "./props";
import { random } from "../generation/layout";
export function dusk(w: World, winter = false) {
  w.weather = "outside";
  w.foot = "asphalt";
  w.mood(
    winter ? 0x9caab4 : 0x9286a3,
    winter ? 0.044 : 0.025,
    0xaabceb,
    winter ? 1.82 : 1.04,
    0xffb081,
    0.62,
    [-22, 6, -14],
  );
  const m = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
 varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader: `varying vec3 v;void main(){
 vec3 d=normalize(v);
 float h=max(0.,d.y);
 vec3 c=mix(vec3(.69,.425,.36),vec3(.17,.18,.39),smoothstep(.0,.32,h));
 c=mix(c,vec3(.018,.056,.17),smoothstep(.24,.91,h));
 float u=d.x*16.+sin(d.z*32.);
 c+=vec3(.082,.039,.025)*sin(37.*d.y+sin(u)*.53+sin(2.2*u)*.26)*exp(-h*4.);
 gl_FragColor=vec4(c,1.);}`,
  });
  const sky = new T.Mesh(new T.SphereGeometry(76, 40, 28), m);
  sky.frustumCulled = false;
  w.scene.add(sky);
  w.maps.set("sky", m);
  w.sounds.push(["wind", 0, 5, 0], ["road", 14, 3, -12]);
}
function leaves(w: World) {
  const c = canvas(512),
    rand = random(84);
  function branch(x: number, y: number, a: number, l: number, d: number) {
    const X = x + l * Math.sin(a),
      Y = y - l * Math.cos(a);
    c.lineWidth = d * 1.1;
    c.strokeStyle = "#392f2a";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
    if (d < 3)
      for (let i = 0; i < 115; i++) {
        const r = rand() * 35,
          theta = rand() * 6.28;
        c.fillStyle = [
          "#20331e",
          "#465832",
          "#596a38",
          "#29391f",
          "#304635",
          "#627541",
        ][i % 6];
        c.beginPath();
        c.ellipse(
          X + r * Math.sin(theta),
          Y + r * Math.cos(theta),
          rand() * 6 + 2,
          rand() * 3 + 1,
          theta,
          0,
          6.29,
        );
        c.fill();
      }
    if (d)
      for (const b of [-1, 0, 1])
        branch(
          X,
          Y,
          a + b * (0.35 + rand() * 0.63),
          l * (0.6 + rand() * 0.22),
          d - 1,
        );
  }
  branch(256, 512, 0, 134, 5);
  const map = texture(c);
  w.cleanup.push(() => map.dispose());
  const mat = new T.MeshLambertMaterial({
    map,
    alphaTest: 0.43,
    side: T.DoubleSide,
  });
  w.maps.set("leaves", mat);
  return mat;
}
export function woodland(w: World, coords: number[][]) {
  const mat = leaves(w);
  const trees = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    mat,
    coords.length * 3,
  );
  const obj = new T.Object3D();
  const transforms: T.Matrix4[][] = [];
  let i = 0;
  for (const [x, z, height] of coords) {
    const h = height || 7 + w.rand() * 6;
    const planes: T.Matrix4[] = [];
    transforms.push(planes);
    for (let j = 0; j < 3; j++) {
      obj.position.set(x, h * 0.5, z);
      obj.rotation.y = (j * Math.PI) / 3;
      obj.scale.set(h * (0.5 + w.rand() * 0.43), h, 1);
      obj.updateMatrix();
      trees.setMatrixAt(i++, obj.matrix);
      planes.push(obj.matrix.clone());
    }
    if (Math.abs(x) < 28 && Math.abs(z) < 28)
      w.cyl(x, 1.35, z, 0.153, 2.7, "wood:#6c6450", true, 0.1, 9);
  }
  trees.castShadow = true;
  trees.computeBoundingSphere();
  w.scene.add(trees);
  const last = new T.Vector3(Infinity, 0, 0);
  w.lod.push((eye) => {
    if (last.distanceToSquared(eye) < 4) return;
    last.copy(eye);
    let count = 0;
    coords.forEach(([x, z], k) => {
      const range = Math.hypot(x - eye.x, z - eye.z);
      const planes = transforms[k];
      if (range < 22) {
        planes.forEach((m) => trees.setMatrixAt(count++, m));
        return;
      }
      // Distant crowns face the camera with one cutout instead of three.
      obj.position.setFromMatrixPosition(planes[0]);
      obj.scale.setFromMatrixScale(planes[0]);
      obj.rotation.y = Math.atan2(eye.x - x, eye.z - z);
      obj.updateMatrix();
      trees.setMatrixAt(count++, obj.matrix);
    });
    trees.count = count;
    trees.instanceMatrix.needsUpdate = true;
  });
}
export function streetlamp(w: World, x: number, z: number) {
  w.cyl(x, 2.04, z, 0.074, 4.08, "metal:#353d44", true, 0.046);
  w.cyl(x, 0.4, z, 0.15, 0.8, "#313b42", false, 0.095);
  w.cyl(x, 4.1, z, 0.1, 0.25, steel, false, 0.24);
  w.batch(
    new T.SphereGeometry(0.31, 16, 12).translate(x, 4.42, z),
    w.glow("#ffcf89", 4),
  );
  const c = canvas(128),
    g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#ffd392");
  g.addColorStop(0.24, "#fcaf5455");
  g.addColorStop(1, "#ffb60000");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  const map = texture(c);
  const m = new T.SpriteMaterial({
    map,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const glow = new T.Sprite(m);
  glow.position.set(x, 4.43, z);
  glow.scale.setScalar(3.35);
  w.lamps.add(glow);
  w.cleanup.push(() => {
    map.dispose();
    m.dispose();
  });
  w.stamp(x, z, 5.9, "rgba(255,199,112,1)");
}
