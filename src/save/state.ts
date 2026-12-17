import { names } from "../generation/layout";
import { defaults, type Settings } from "../config/settings";
export type { Settings };
export type Run = {
  id: number;
  seed: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  visited: number[];
  dark: boolean;
  open: number[];
};
export function read<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem("between." + key) ?? "null") ?? fallback
    );
  } catch {
    return fallback;
  }
}
export function write(key: string, value: unknown) {
  try {
    localStorage.setItem("between." + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function restore(): Run | null {
  const s = read<Run | null>("run", null);
  return s &&
    names[s.id] &&
    [s.seed, s.x, s.y, s.z, s.yaw, s.pitch].every(Number.isFinite) &&
    Array.isArray(s.visited) &&
    Array.isArray(s.open)
    ? s
    : null;
}
export const cfg: Settings = { ...defaults, ...read("options", {}) };
export const tr = (ru: string, en: string) => (cfg.lang ? en : ru);
