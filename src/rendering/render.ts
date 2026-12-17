import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { World } from "../world/world";
import { cfg } from "../save/state";

export function reflection(
  w: World,
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  water = true,
) {
  if (!water && !cfg.quality) return;
  const size = [256, 512, 1024][cfg.quality];
  const mirror = new Reflector(new T.PlaneGeometry(width, depth), {
    textureWidth: size,
    textureHeight: size,
    multisample: 0,
    clipBias: 0.001,
  });
  const mat = mirror.material as T.ShaderMaterial;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.uniforms.t = w.time;
  mat.vertexShader = `
 uniform mat4 textureMatrix;varying vec4 proj;varying vec3 site;
 void main(){site=(modelMatrix*vec4(position,1.)).xyz;proj=textureMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  mat.fragmentShader = `
 uniform sampler2D tDiffuse;uniform float t;varying vec4 proj;varying vec3 site;
 void main(){
 vec2 u=site.xz;
 vec3 view=normalize(cameraPosition-site);
 vec2 p=proj.xy/proj.w;
 ${
   water
     ? `
 vec2 slope=vec2(0.);
 for(int i=1;i<=5;i++){
 float a=float(i)*2.34; vec2 d=vec2(sin(a),cos(a));
 float s=dot(d,u)*float(i*i)*1.6+t*(1.+a*.18);
 slope+=d*sin(s+cos(u.x*4.+u.y*3.+t))*.018;
 }
 vec3 n=normalize(vec3(slope.x,1.,slope.y));
 float f=pow(1.-max(0.,dot(view,n)),3.);
 vec3 ref=texture2D(tDiffuse,p+slope*.33).rgb;
 float spec=pow(max(0.,dot(reflect(-view,n),normalize(vec3(.8,.32,-.6)))),260.);
 gl_FragColor=vec4(mix(vec3(.008,.37,.38),ref,.27+.72*f)+spec*2.,.56+f*.42);
 `
     : `gl_FragColor=vec4(texture2D(tDiffuse,p,2.0).rgb,.12+.14*pow(1.-abs(view.y),4.));`
 }
 }`;
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(x, y, z);
  w.scene.add(mirror);
  w.cleanup.push(() => mirror.dispose());
}
export class Display {
  renderer = new T.WebGLRenderer({
    antialias: false,
    powerPreference: "high-performance",
  });
  camera = new T.PerspectiveCamera(72, 1, 0.045, 75);
  flash = new T.SpotLight(0xfff5dc, 0, 20, 0.48, 0.7, 1.55);
  target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    type: T.HalfFloatType,
  });
  screen = new T.Scene();
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  vintage = false;
  uniforms = {
    frame: { value: this.target.texture },
    depth: { value: this.target.depthTexture },
    texel: { value: new T.Vector2() },
    farZ: { value: 75 },
    grain: { value: 0 },
    fringe: { value: 0 },
    retro: { value: 0 },
    quality: { value: 1 },
    t: { value: 0 },
  };
  constructor() {
    const r = this.renderer;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;
    r.info.autoReset = false;
    document.querySelector("#view")!.append(r.domElement);
    this.flash.target.position.set(0, 0, -1);
    this.camera.add(this.flash, this.flash.target);
    const mat = new T.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: `
 varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
 varying vec2 v;uniform sampler2D frame,depth;uniform vec2 texel;uniform float farZ,grain,fringe,retro,quality,t;
 float distAt(vec2 p){return .045*farZ/(farZ-texture2D(depth,p).x*(farZ-.045));}
 void main(){
 vec2 uv=v-.5;
 float len=dot(uv,uv);
 vec2 d=uv*len*.008*fringe;
 vec3 c=vec3(texture2D(frame,v+d).r,texture2D(frame,v).g,texture2D(frame,v-d).b);
 float z=distAt(v),ao=0.;
 vec3 bloom=vec3(0.);
 for(int i=0;i<12;i++){
 if(quality<.5 && i>=4)break;
 float index=float(i)+1.;
 vec2 q=vec2(cos(index*2.4),sin(index*2.4))*texel*index;
 float delta=z-distAt(v+q*clamp(7./z,.45,3.));
 ao+=smoothstep(.015,.16,delta)*(1.-smoothstep(.18,.88,delta));
 bloom+=max(texture2D(frame,v+q*2.2).rgb-.87,vec3(0.));
 }
 c=c*(1.-ao*.044)+bloom*.024;
 c=c*(2.15*c+.12)/(c*(2.0*c+.78)+.17);
 c=mix(c,c*vec3(1.11,1.05,.87)+.015,retro);
 c*=1.04-len*(.64+.5*retro);
 c=pow(max(c,vec3(.0)),vec3(.4545));
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+t)*43758.54)-.5)*(.038*grain+.07*retro);
 gl_FragColor=vec4(c,1.);
 }`,
    });
    this.screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat));
    this.resize();
  }
  resize() {
    const h = this.vintage
        ? Math.min(innerHeight, innerWidth * 0.75)
        : innerHeight,
      w = this.vintage ? (h * 4) / 3 : innerWidth;
    const scale =
      Math.min(devicePixelRatio, 1.6) * cfg.scale * (this.vintage ? 0.72 : 1);
    this.renderer.setSize(w, h);
    this.target.setSize(Math.round(w * scale), Math.round(h * scale));
    this.uniforms.texel.value.set(
      1 / this.target.width,
      1 / this.target.height,
    );
    Object.assign(this.camera, {
      aspect: w / h,
      fov: cfg.fov,
      far: cfg.distance,
    });
    this.camera.updateProjectionMatrix();
    this.uniforms.farZ.value = cfg.distance;
    this.uniforms.fringe.value = Number(cfg.fringe || this.vintage);
    this.uniforms.retro.value = Number(this.vintage);
    this.uniforms.grain.value = Number(cfg.grain);
    this.uniforms.quality.value = cfg.quality;
  }
  draw(w: World) {
    w.lod.forEach((update) => update(this.camera.position));
    const r = this.renderer;
    r.info.reset();
    this.uniforms.t.value = w.time.value;
    r.setRenderTarget(this.target);
    r.render(w.scene, this.camera);
    r.setRenderTarget(null);
    r.render(this.screen, this.ortho);
  }
}
