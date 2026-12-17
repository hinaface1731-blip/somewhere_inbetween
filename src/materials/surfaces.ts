import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { random } from "../generation/layout";
export function canvas(w = 512, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d", { willReadFrequently: true })!;
}
export function texture(c: CanvasRenderingContext2D) {
  const t = new T.CanvasTexture(c.canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const files = {
  carpet: "dirty_carpet",
  grass: "grass_ground",
  asphalt: "asphalt_02",
  wood: "wood_table",
  lino: "linoleum_brown",
  stone: "terrazzo_tiles",
  cement: "concrete_wall_004",
  paint: "grey_plaster",
};
const maps = new Map<string, T.Texture>();
export let bench: T.Group;
export async function loadAssets() {
  const loader = new T.TextureLoader();
  await Promise.all([
    ...Object.entries(files).map(async ([name, path]) => {
      const t = await loader.loadAsync("./" + path + ".jpg");
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      maps.set(name, t);
    }),
    new GLTFLoader().loadAsync("./painted_wooden_bench.gltf").then((g) => {
      bench = g.scene;
    }),
  ]);
  const rand = random(991);
  for (const key of ["tile", "paper", "ceiling", "shutter", "mosaic"]) {
    const c = canvas();
    c.fillStyle = "#eeeae3";
    c.fillRect(0, 0, 512, 512);
    if (key === "paper") {
      for (let i = -1; i <= 16; i++)
        for (let j = 0; j <= 32; j++) {
          c.strokeStyle = j % 2 ? "#bbb5a0" : "#d6cebc";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(i * 32, j * 16);
          c.lineTo(i * 32 + 16, j * 16 - 7);
          c.lineTo(i * 32 + 32, j * 16);
          c.stroke();
        }
      c.fillStyle = "#9993";
      c.fillRect(0, 0, 3, 512);
    } else if (key === "shutter") {
      for (let y = 0; y < 512; y += 16) {
        c.fillStyle = "#777";
        c.fillRect(0, y, 512, 3);
        c.fillStyle = "white";
        c.fillRect(0, y + 3, 512, 2);
      }
    } else {
      const s = key === "ceiling" ? 128 : key === "tile" ? 64 : 16;
      for (let x = 0; x < 512; x += s)
        for (let y = 0; y < 512; y += s) {
          const l = key === "mosaic" ? 40 + rand() * 55 : 89 + rand() * 9;
          c.fillStyle =
            key === "mosaic"
              ? "hsl(" + (180 + rand() * 40) + ",42%," + l + "%)"
              : "hsl(47,12%," + l + "%)";
          c.fillRect(x, y, s, s);
          c.strokeStyle = key === "ceiling" ? "#777" : "#9c9b8e";
          c.lineWidth = key === "ceiling" ? 3 : 1.55;
          c.strokeRect(x, y, s, s);
          c.strokeStyle = "#fffd";
          c.lineWidth = 1;
          c.strokeRect(x + 2, y + 2, s - 4, s - 4);
        }
    }
    for (let i = 0; i < 72000; i++) {
      c.fillStyle =
        "rgba(20,15,0," + rand() * (key === "ceiling" ? 0.42 : 0.09) + ")";
      c.fillRect(rand() * 512, rand() * 512, 1.3, 1.3);
    }
    maps.set(key, texture(c));
  }
}
export const surface = (key: string) => maps.get(key);
export const sizes: Record<string, number> = {
  tile: 1.3,
  ceiling: 2.4,
  shutter: 1.6,
  paper: 1.6,
  mosaic: 1.45,
  stone: 3.2,
  grass: 6,
  asphalt: 5,
  cement: 4,
};
