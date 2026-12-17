export const defaults = {
  lang: 0,
  quality: 1,
  scale: 1,
  distance: 65,
  shadows: 1,
  ambience: 0.65,
  steps: 0.52,
  sensitivity: 1,
  fov: 72,
  bob: true,
  grain: true,
  fringe: false,
  mute: false,
};
export type Settings = typeof defaults;
