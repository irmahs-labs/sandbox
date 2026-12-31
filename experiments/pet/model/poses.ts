/**
 * How Tokkae moves: where every part of her is, `t` seconds into what she is
 * doing. Only numbers. Angles are in radians.
 */

export interface Pose {
  /** Taller and thinner, or below 0 squashed */
  breath: number;
  /** Eyebrows: above 0 angry, below 0 sad, none at 0 */
  brow: number;
  eyes: "open" | "shut" | "smile";
  /** Off the floor */
  hop: number;
  /** The whole body, to the side */
  lean: number;
  /** An arm, out from the body and up */
  left: number;
  /** An arm, forward */
  leftForward: number;
  /** The head, down */
  nod: number;
  right: number;
  rightForward: number;
  /** The head, to the side */
  tilt: number;
  /** The head, round */
  turn: number;
}

export type Moving = Exclude<keyof Pose, "eyes">;

export type Anim =
  | "alert"
  | "angry"
  | "bug"
  | "cry"
  | "hop"
  | "idle"
  | "love"
  | "nap"
  | "sleepy"
  | "wag"
  | "wave";

const REST: Pose = {
  breath: 0,
  brow: 0,
  eyes: "open",
  hop: 0,
  lean: 0,
  left: 0.35,
  leftForward: 0,
  nod: 0,
  right: 0.35,
  rightForward: 0,
  tilt: 0,
  turn: 0,
};

/** When the bug she is fed reaches her, in seconds */
export const CAUGHT_AT = 0.75;

/** A wave that comes round every `seconds` */
const wave = (t: number, seconds: number) =>
  Math.sin((t / seconds) * Math.PI * 2);

/** One bounce every `seconds`: 0 on the floor, 1 at the top */
const bounce = (t: number, seconds: number) =>
  Math.abs(Math.sin((t / seconds) * Math.PI));

/** Both arms at once */
const arms = (out: number, forward = 0) => ({
  left: out,
  leftForward: forward,
  right: out,
  rightForward: forward,
});

const POSES: Record<Anim, (t: number) => Partial<Pose>> = {
  alert: (t) => ({
    ...arms(0.9),
    hop: Math.max(0, 0.25 - t),
    turn: wave(t, 0.7) * 0.22 * Math.max(0, 1.6 - t),
  }),
  angry: (t) => ({
    ...arms(1.1, 0.3),
    breath: bounce(t, 0.5) * 0.02,
    brow: 1.1,
    hop: bounce(t, 0.4) * 0.06,
    lean: wave(t, 0.17) * 0.018,
    nod: 0.08,
  }),
  // She watches it come, snaps, and chews
  bug: (t) =>
    t < CAUGHT_AT
      ? { ...arms(0.8, 0.5), nod: -0.12, turn: 0.45 * (1 - t / CAUGHT_AT) }
      : {
          ...arms(0.3, 0.9),
          breath: wave(t, 0.4) * 0.025,
          eyes: "smile",
          nod: 0.05 + bounce(t, 0.4) * 0.12,
        },
  cry: (t) => ({
    ...arms(0.5, 0.5),
    breath: bounce(t, 0.5) * 0.02 - 0.015,
    brow: -1,
    eyes: t % 3 > 1.6 ? "shut" : "open",
    nod: 0.14,
    tilt: wave(t, 0.5) * 0.03,
  }),
  hop: (t) => ({
    ...arms(0.6 + bounce(t, 0.55) * 1.7),
    breath: bounce(t, 0.55) * 0.1 - 0.05,
    eyes: "smile",
    hop: bounce(t, 0.55) * 0.5,
    nod: -0.1,
  }),
  idle: (t) => ({
    ...arms(0.35 + wave(t, 3) * 0.06),
    breath: wave(t, 3) * 0.014,
    tilt: wave(t, 8) * 0.07,
  }),
  love: (t) => ({
    ...arms(-0.5, 1.05),
    breath: wave(t, 1) * 0.02,
    eyes: "smile",
    lean: wave(t, 1.6) * 0.07,
    tilt: wave(t, 1.6) * 0.15,
  }),
  nap: (t) => ({
    ...arms(0.15, 0.25),
    breath: wave(t, 3.6) * 0.03 - 0.06,
    eyes: "shut",
    lean: 0.04,
    nod: 0.3 + wave(t, 3.6) * 0.03,
    tilt: 0.2,
  }),
  sleepy: (t) => ({
    ...arms(0.2),
    breath: wave(t, 3) * 0.014 - 0.02,
    eyes: t % 4 > 1.4 ? "shut" : "open",
    nod: 0.16 + wave(t, 4) * 0.12,
    tilt: wave(t, 5) * 0.08,
  }),
  wag: (t) => ({
    ...arms(0.75 + wave(t, 0.8) * 0.25),
    breath: wave(t, 0.8) * 0.02,
    eyes: t % 5 > 3 ? "smile" : "open",
    hop: bounce(t, 0.8) * 0.06,
    lean: wave(t, 1.6) * 0.06,
    tilt: wave(t, 1.6) * 0.1,
  }),
  wave: (t) => ({
    brow: -0.6,
    right: 2.2 + wave(t, 0.7) * 0.3,
    tilt: -0.1,
  }),
};

export const poseAt = (anim: Anim, t: number): Pose => ({
  ...REST,
  ...POSES[anim](t),
});
