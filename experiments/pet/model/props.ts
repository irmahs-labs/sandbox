import { CanvasTexture, Sprite, SpriteMaterial } from "three";
import type { Group, Object3D } from "three";

import { add, BALL, group, heart, vinyl } from "./parts.ts";
import { CAUGHT_AT } from "./poses.ts";
import type { Anim } from "./poses.ts";

/** What floats around her, each kind shown only while it belongs */

export interface Look {
  /** Starts the pose over, for the same button pressed twice */
  again?: boolean;
  anim: Anim;
  /** 0 just hatched, 1 grown up */
  growth: number;
  muddy: boolean;
  soapy: boolean;
  stage: Stage;
}

export type Stage = "egg" | "hatchling" | "little" | "young" | "adult";

interface Prop {
  isShown: (look: Look, t: number) => boolean;
  move: (t: number) => void;
  things: readonly Object3D[];
}

const many = (n: number, scene: Object3D, fill: (one: Group) => void) =>
  Array.from({ length: n }, () => {
    const one = group(scene, 0, 0, 0);
    fill(one);

    return one;
  });

/** In and out again, over a life from 0 to 1 */
const grown = (life: number) => Math.sin(life * Math.PI) + 0.001;

/** A letter that always faces the visitor */
const letter = (text: string, color: string) => {
  const page = document.createElement("canvas");
  page.width = 128;
  page.height = 128;

  const pen = page.getContext("2d");

  if (pen) {
    pen.fillStyle = color;
    pen.font = "800 110px system-ui, sans-serif";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(text, 64, 64);
  }

  return new Sprite(new SpriteMaterial({ map: new CanvasTexture(page) }));
};

const hearts = (scene: Object3D): Prop => {
  const outline = heart();
  const red = vinyl("#f0675c");
  const things = many(4, scene, (one) => add(one, outline, red));

  return {
    isShown: ({ anim }) => anim === "love",
    move: (t) => {
      for (const [i, one] of things.entries()) {
        const life = (t * 0.55 + i / 4) % 1;
        const side = i % 2 === 0 ? -1 : 1;

        one.position.set(
          side * (1.35 + (i % 3) * 0.12) + Math.sin(t * 3 + i) * 0.08,
          1.5 + life * 1.7,
          0.4
        );
        one.scale.setScalar(0.2 * grown(life));
      }
    },
    things,
  };
};

const bubbles = (scene: Object3D): Prop => {
  const soap = vinyl("#ffffff", {
    clearcoat: 1,
    opacity: 0.55,
    roughness: 0.08,
    transparent: true,
  });

  const things = many(18, scene, (one) => {
    add(one, BALL, soap).castShadow = false;
  });

  return {
    isShown: ({ soapy }) => soapy,
    move: (t) => {
      for (const [i, one] of things.entries()) {
        const life = (t * 0.45 + i * 0.29) % 1;
        const turn = i * 2.4;

        one.position.set(
          Math.cos(turn) * (0.9 + (i % 3) * 0.3),
          0.2 + life * 3,
          Math.abs(Math.sin(turn)) * 0.8 + 0.6
        );
        one.scale.setScalar((0.11 + (i % 4) * 0.045) * grown(life));
      }
    },
    things,
  };
};

const tears = (scene: Object3D): Prop => {
  const water = vinyl("#6fa3dc", { clearcoat: 1, roughness: 0.1 });

  const things = many(4, scene, (one) => {
    add(one, BALL, water, [0, 0, 0], [0.07, 0.1, 0.07]);
  });

  return {
    isShown: ({ anim }) => anim === "cry",
    move: (t) => {
      for (const [i, one] of things.entries()) {
        const fall = (t * 0.9 + i * 0.25) % 1;
        const side = i % 2 === 0 ? -1 : 1;

        one.position.set(
          side * (0.62 + fall * 0.7),
          2.15 + fall * 0.7 - fall * fall * 2.7,
          1.05
        );
      }
    },
    things,
  };
};

const zs = (scene: Object3D): Prop => {
  const things = many(3, scene, (one) => one.add(letter("z", "#fff3cf")));

  return {
    isShown: ({ anim }) => anim === "nap",
    move: (t) => {
      for (const [i, one] of things.entries()) {
        const life = (t * 0.3 + i / 3) % 1;

        one.position.set(-0.8 - life * 0.6, 2.5 + life, 0.7);
        one.scale.setScalar((0.3 + life * 0.4) * grown(life));
      }
    },
    things,
  };
};

const bang = (scene: Object3D): Prop => {
  const things = many(1, scene, (one) => one.add(letter("!", "#f0675c")));

  for (const one of things) {
    one.position.set(1.35, 3, 0.3);
  }

  return {
    isShown: ({ anim }) => anim === "alert",
    move: () => {
      // It stays where it is
    },
    things,
  };
};

const bug = (scene: Object3D): Prop => {
  const dark = vinyl("#2f3b34");
  const wing = vinyl("#ffffff", { opacity: 0.8, transparent: true });

  const things = many(1, scene, (one) => {
    add(one, BALL, dark, [0, 0, 0], [0.15, 0.11, 0.11]);
    add(one, BALL, wing, [0.03, 0.13, 0.07], [0.08, 0.11, 0.03]);
    add(one, BALL, wing, [0.03, 0.13, -0.07], [0.08, 0.11, 0.03]);
  });

  return {
    isShown: ({ anim }, t) => anim === "bug" && t < CAUGHT_AT,
    move: (t) => {
      const far = 1 - Math.min(1, t / CAUGHT_AT);

      for (const one of things) {
        one.position.set(1.9 * far, 1.85 + Math.sin(t * 24) * 0.09 * far, 1.15);
      }
    },
    things,
  };
};

export const buildProps = (scene: Object3D) => {
  const all = group(scene, 0, 0, 0);

  const props = [hearts, bubbles, tears, zs, bang, bug].map((build) =>
    build(all)
  );

  return (look: Look, t: number, size: number) => {
    // As small as she is
    all.scale.setScalar(size);

    for (const { isShown, move, things } of props) {
      const visible = isShown(look, t);

      for (const thing of things) {
        thing.visible = visible;
      }

      if (visible) {
        move(t);
      }
    }
  };
};
