import { ANIMS, FRAMES, PALETTE } from "./sprites.js";

/**
 * Tokkae in pixels, for a browser that can't draw the 3D model: the same
 * `show` as model.js.
 */
const FRAME_MS = 180;
const WIDTH = 22;
const HEIGHT = 19;

// Drawn over it: mud while it's dirty, soap while it's washed
const MUD = [
  [8, 11],
  [12, 13],
  [10, 14],
  [7, 6],
  [13, 7],
];

const EGG = [
  "...bbbb...",
  "..bbbbbb..",
  ".bbbbbbbb.",
  ".bbggbbbb.",
  ".bbggbbbb.",
  "bbbbbbbbbb",
  "bbbbbbggbb",
  "bbbbbbggbb",
  "bbbbbbbbbb",
  "bbggbbbbbb",
  "bbggbbbgbb",
  ".bbbbbbbb.",
  ".bbbbbbbb.",
  "..bbbbbb..",
];

const SOAP = [
  [3, 5],
  [18, 7],
  [5, 12],
  [16, 13],
  [10, 1],
  [2, 9],
  [19, 3],
];

export const openPixels = (canvas, still) => {
  const pen = canvas.getContext("2d");

  let look = { anim: "idle", muddy: false, soapy: false };
  let frame = 0;

  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  const dot = (x, y, color) => {
    pen.fillStyle = color;
    pen.fillRect(x, y, 1, 1);
  };

  const draw = () => {
    const frames = ANIMS[look.anim];
    const isEgg = look.stage === "egg";

    const rows = isEgg
      ? EGG
      : FRAMES[frames[still.matches ? 0 : frame % frames.length]];

    pen.clearRect(0, 0, WIDTH, HEIGHT);

    for (const [y, row] of rows.entries()) {
      for (const [x, key] of [...row].entries()) {
        if (key !== ".") {
          dot(x + (isEgg ? 6 : 3), y + (isEgg ? 4 : 1), PALETTE[key]);
        }
      }
    }

    if (look.soapy) {
      for (const [i, [x, y]] of SOAP.entries()) {
        dot(x, y + ((frame + i) % 2), "#ffffff");
      }
    } else if (look.muddy) {
      for (const [x, y] of MUD) {
        dot(x, y, "#8a6a4a");
      }
    }
  };

  setInterval(() => {
    frame += 1;
    draw();
  }, FRAME_MS);

  return {
    show: (next) => {
      if (next.anim !== look.anim) {
        frame = 0;
      }

      look = next;
      draw();
    },
  };
};
