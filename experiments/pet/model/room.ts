import {
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
} from "three";
import type { WebGLRenderer } from "three";

import { discard } from "./gecko.ts";
import { add, cutOut, group, vinyl } from "./parts.ts";

// Her light and her lily pad, from src/lib/tokkae-3d/stage.ts in
// irmahs-labs/landing-page

/** A soft room round the stage, seen only in Tokkae's shine */
export const light = (scene: Scene, renderer: WebGLRenderer) => {
  const room = new Scene();
  const dome = new SphereGeometry(20, 24, 16);
  const { position } = dome.attributes;
  const low = [0.2, 0.26, 0.24] as const;
  const high = [0.8, 0.86, 0.82] as const;
  const tints: number[] = [];

  for (let i = 0; i < (position?.count ?? 0); i += 1) {
    const up = MathUtils.smoothstep((position?.getY(i) ?? 0) / 20, -0.6, 1);
    tints.push(...low.map((n, c) => n + ((high[c] ?? n) - n) * up));
  }

  dome.setAttribute("color", new Float32BufferAttribute(tints, 3));
  room.add(
    new Mesh(
      dome,
      new MeshBasicMaterial({ side: BackSide, vertexColors: true })
    )
  );

  for (const [x, y, z, w, h, power] of [
    [-7, 8, 7, 5, 5, 9],
    [9, 4, 2, 2, 7, 4],
  ] as const) {
    const lamp = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({
        color: new Color(power, power, power * 0.92),
        side: DoubleSide,
      })
    );

    lamp.position.set(x, y, z);
    lamp.lookAt(0, 0, 0);
    room.add(lamp);
  }

  const maker = new PMREMGenerator(renderer);
  scene.environment = maker.fromScene(room, 0.03).texture;
  maker.dispose();
  discard(room);

  const sun = new DirectionalLight("#fff1d6", 2.3);
  sun.position.set(-3.5, 7, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 4;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    bottom: -2.5,
    far: 18,
    left: -3.5,
    near: 1,
    right: 3.5,
    top: 4.5,
  });

  const edge = new DirectionalLight("#e9f7c0", 1.2);
  edge.position.set(5, 3.5, -6);
  scene.add(sun, edge, new HemisphereLight("#eef6ea", "#7f9e78", 0.75));
};

/** The lily pad Tokkae stands on */
export const buildPad = (scene: Scene) => {
  const size = 1.95;

  const corners = Array.from({ length: 65 }, (_, i) => {
    const a = 0.16 + (i / 64) * (Math.PI * 2 - 0.32);

    return [Math.cos(a) * size, Math.sin(a) * size] as const;
  });

  const pad = group(scene, 0, -0.07, 0);
  pad.rotation.y = 0.6;

  const leaf = add(
    pad,
    cutOut([[0, 0], ...corners], 0.04, 0.04),
    vinyl("#5c9f62", { clearcoat: 0.2, roughness: 0.62 })
  );

  leaf.rotation.x = -Math.PI / 2;

  const vein = vinyl("#79b574", { clearcoat: 0, roughness: 0.7 });

  for (let i = 1; i < 11; i += 1) {
    const a = 0.16 + (i * (Math.PI * 2 - 0.32)) / 11;

    const line = add(pad, new BoxGeometry(size * 0.82, 0.012, 0.022), vein, [
      Math.cos(a) * size * 0.5,
      0.062,
      -Math.sin(a) * size * 0.5,
    ]);

    line.rotation.y = a;
    line.castShadow = false;
  }
};
