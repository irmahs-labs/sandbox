import { MathUtils, PerspectiveCamera, Scene, WebGLRenderer } from "three";

import { buildGecko } from "./gecko.ts";
import { poseAt } from "./poses.ts";
import type { Moving, Pose } from "./poses.ts";
import { buildProps } from "./props.ts";
import type { Look } from "./props.ts";
import { buildPad, light } from "./room.ts";

/** How tall and wide a piece of her world the screen shows */
const TALL = 4.45;
const WIDE = 4.5;

/** Where a pose is held for visitors who ask for less motion */
const HELD_AT = 0.5;

/** How fast she eases into a pose, and turns to the pointer */
const EASE = 14;
const GAZE = 5;

const MOVING: readonly Moving[] = [
  "breath",
  "brow",
  "hop",
  "lean",
  "left",
  "leftForward",
  "nod",
  "right",
  "rightForward",
  "tilt",
  "turn",
];

/**
 * Tokkae in 3D on a canvas. Throws where the browser can't draw in 3D: use
 * pixels.js instead.
 */
export const openModel = (canvas: HTMLCanvasElement, still: MediaQueryList) => {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas });
  renderer.shadowMap.enabled = true;

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 60);
  light(scene, renderer);
  buildPad(scene);

  const gecko = buildGecko(scene);
  const moveProps = buildProps(scene);
  const now: Pose = poseAt("idle", 0);
  const gaze = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };

  let look: Look = { anim: "idle", muddy: false, soapy: false };
  let since = performance.now();
  let last = since;
  let talksUntil = 0;

  const draw = (time: number) => {
    const isCalm = still.matches;
    const t = isCalm ? HELD_AT : Math.max(0, (time - since) / 1000);
    const step = Math.min(0.1, Math.max(0, (time - last) / 1000));
    const pose = poseAt(look.anim, t);

    last = time;

    // She has no mouth: she talks with her head
    if (time < talksUntil) {
      pose.nod += Math.sin(time / 55) * 0.05;
    }

    if (isCalm) {
      Object.assign(now, pose);
    } else {
      gaze.x = MathUtils.damp(gaze.x, pointer.x, GAZE, step);
      gaze.y = MathUtils.damp(gaze.y, pointer.y, GAZE, step);

      if (look.anim !== "nap") {
        pose.turn += gaze.x * 0.4;
        pose.nod += gaze.y * 0.2;
      }

      for (const part of MOVING) {
        now[part] = MathUtils.damp(now[part], pose[part], EASE, step);
      }

      now.eyes = pose.eyes;
    }

    // Her tail and her blinks keep their own time, whatever she does
    gecko.act(now, isCalm ? HELD_AT : time / 1000);

    for (const spot of gecko.mud) {
      spot.visible = look.muddy;
    }

    moveProps(look, t);
    renderer.render(scene, camera);
  };

  const fit = () => {
    const { clientHeight, clientWidth } = canvas;

    if (clientWidth === 0 || clientHeight === 0) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;

    const tall = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const far = Math.max(TALL / tall, WIDE / (tall * camera.aspect));
    camera.position.set(0, 1.7 + far * 0.13, far);
    camera.lookAt(0, 1.48, 0);
    camera.updateProjectionMatrix();
  };

  new ResizeObserver(fit).observe(canvas);
  fit();

  // She looks at the pointer, wherever on the page that is
  window.addEventListener("pointermove", ({ clientX, clientY }) => {
    const box = canvas.getBoundingClientRect();
    const x = (clientX - box.x - box.width / 2) / (window.innerWidth / 2);
    const y = (clientY - box.y - box.height / 2) / (window.innerHeight / 2);

    pointer.x = MathUtils.clamp(x, -1, 1);
    pointer.y = MathUtils.clamp(y, -1, 1);
  });

  renderer.setAnimationLoop(draw);

  return {
    show: (next: Look) => {
      if (next.anim !== look.anim || next.again) {
        since = performance.now();
      }

      look = next;
    },
    /** Nods along for `ms`, while she says something */
    talk: (ms: number) => {
      talksUntil = performance.now() + ms;
    },
  };
};
