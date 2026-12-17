import { test } from "node:test";
import assert from "node:assert/strict";
import { names, routes, offices } from "../src/generation/layout";
import { Player } from "../src/player/controller";
import { crossing } from "../src/portals/gate";
import { restore, write } from "../src/save/state";

test("generation is repeatable and has clear aisles between modules", () => {
  assert.deepEqual(offices(1708), offices(1708));
  assert.notDeepEqual(offices(17), offices(18));
  for (let i = 0; i < 300; i++) {
    const walls = offices(i);
    for (const wall of walls) {
      const dx = Math.abs(wall.x - Math.round(wall.x / 6) * 6);
      const dz = Math.abs(wall.z - (Math.round((wall.z - 3) / 6) * 6 + 3));
      assert.ok(dx + wall.w / 2 < 2.6 && dz + wall.d / 2 < 2.6);
    }
  }
});
test("every space is reachable from every other space", () => {
  for (let i = 0; i < names.length; i++) {
    const seen = new Set([i]);
    for (const n of seen) {
      assert.equal(routes[n].length, 2);
      routes[n].forEach((v) => seen.add(v));
    }
    assert.equal(seen.size, names.length);
  }
});
test("portals require crossing the correct threshold while open", () => {
  const gate = { x: 2, z: 5, y: 0, open: false, to: 0 };
  const check = (x: number, z: number) => crossing([gate], x, 0, z);
  assert.equal(check(2, 3), undefined);
  gate.open = true;
  assert.equal(check(2, 5.1), undefined);
  assert.equal(check(3, 3), undefined);
  assert.equal(check(2, 3), 0);
});
test("sprint cannot cross a thin partition even in a slow frame", () => {
  const p = new Player();
  p.keys.add("KeyW");
  p.keys.add("ShiftLeft");
  const wall = { x: 0, z: -2, w: 3, d: 0.01, lo: 0, hi: 3, disabled: false };
  const move = () => {
    for (let i = 0; i < 20; i++)
      p.update(
        0.075,
        [wall],
        () => 0,
        -99,
        () => {},
      );
  };
  move();
  assert.ok(p.pos.z > -1.74 && p.pos.z < -1.6);
  wall.disabled = true;
  move();
  assert.ok(p.pos.z < -5);
});
test("save round trip, invalid data and blocked browser storage", () => {
  let data = "";
  const state = {
    id: 1,
    seed: 483,
    x: 0,
    y: 0,
    z: -2,
    yaw: 1.55,
    pitch: 0.1,
    visited: [0, 1],
    dark: false,
    open: [1],
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      setItem: (_: string, s: string) => (data = s),
      getItem: () => data,
    },
  });
  assert.ok(write("run", state));
  assert.deepEqual(restore(), state);
  data = "invalid";
  assert.equal(restore(), null);
  write("run", { ...state, id: 188 });
  assert.equal(restore(), null);
  Reflect.deleteProperty(globalThis, "localStorage");
  assert.equal(write("run", state), false);
});
test("water slows movement and crouching allows a low passage", () => {
  const walk = (water: number, crouch: boolean) => {
    const p = new Player();
    p.keys.add("KeyW");
    if (crouch) p.keys.add("KeyC");
    for (let j = 0; j < 120; j++)
      p.update(
        0.016,
        [{ x: 0, z: -2.3, w: 3, d: 0.5, lo: 1.32, hi: 2.9 }],
        () => 0,
        water,
        () => {},
      );
    return p.pos.z;
  };
  assert.ok(walk(-10, true) < -2.54);
  assert.ok(walk(-10, false) > -1.8);
  const p = new Player();
  p.keys.add("KeyW");
  for (let i = 0; i < 60; i++)
    p.update(
      1 / 60,
      [],
      () => 0,
      0.5,
      () => {},
    );
  assert.ok(p.wet && p.pos.z < -1.1 && p.pos.z > -1.5);
});
