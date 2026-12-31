import { DoubleSide, LatheGeometry, Vector2 } from "three";
import type { Object3D } from "three";

import { PALETTE } from "./palette.ts";
import { add, BALL, group, vinyl } from "./parts.ts";

/** The egg she comes out of, and what is left of it on her first day */

const TALL = 2.5;
const WIDE = 1;
const SIDES = 48;

/** Where the shell breaks, and how deep its zigzag goes */
const RIM = 0.82;
const TOOTH = 0.13;

const cream = () =>
  vinyl("#fff6dc", { clearcoat: 0.2, roughness: 0.6, side: DoubleSide });

/** How far the egg reaches from its axis at a height, fuller at the bottom */
const reach = (y: number) => {
  const up = y / TALL;

  return WIDE * Math.sqrt(Math.max(0, up * (1 - up))) * 2 * (1.12 - up * 0.3);
};

const profile = (from: number, to: number) =>
  Array.from({ length: 33 }, (_, i) => {
    // Closer together at the ends, where it curves most
    const y = from + ((1 - Math.cos((i / 32) * Math.PI)) / 2) * (to - from);

    return new Vector2(reach(y), y);
  });

/** A piece of shell with a zigzag edge, at its top or its bottom */
const broken = (points: Vector2[], isTop: boolean) => {
  const geometry = new LatheGeometry(points, SIDES);
  const { position } = geometry.attributes;
  const edge = isTop ? 0 : points.length - 1;

  if (position) {
    for (let side = 0; side <= SIDES; side += 1) {
      const i = side * points.length + edge;
      const tooth = Math.abs((side % 6) - 3) / 3 - 0.5;

      position.setY(i, position.getY(i) + tooth * TOOTH * 2);
    }
  }

  return geometry;
};

const SPOTS = [
  [0.4, 0.9, 0.17],
  [-0.5, 1.45, 0.14],
  [0.75, 1.75, 0.1],
  [-0.15, 0.5, 0.11],
  [-1.1, 0.8, 0.13],
  [2.4, 1.2, 0.18],
] as const;

/** Her spots, already on the egg: round it, up it, and how big */
const spotsOn = (parent: Object3D, highest: number) => {
  const green = vinyl(PALETTE.g);

  for (const [turn, y, size] of SPOTS) {
    if (y + size < highest) {
      const r = reach(y);

      const spot = group(parent, Math.sin(turn) * r, y, Math.cos(turn) * r);

      spot.rotation.set(0, turn, 0);
      add(spot, BALL, green, [0, 0, 0], [size, size, 0.025]);
    }
  }
};

export const buildEgg = (scene: Object3D) => {
  const egg = group(scene, 0, 0, 0);
  add(egg, new LatheGeometry(profile(0, TALL), SIDES), cream());
  spotsOn(egg, TALL);

  return egg;
};

/** The half she still sits in */
export const buildCup = (parent: Object3D) => {
  const cup = group(parent, 0, 0, 0);
  add(cup, broken(profile(0, RIM), false), cream());
  spotsOn(cup, RIM - TOOTH);

  return cup;
};

/** The bit still on her head, open along the way `parent` faces */
export const buildCap = (parent: Object3D) => {
  const cap = group(parent, 0, 0, 0);
  const dome = broken(profile(TALL - 0.42, TALL), true);
  dome.translate(0, 0.42 - TALL, 0);
  add(cap, dome, cream());
  cap.rotation.x = Math.PI / 2;

  return cap;
};
