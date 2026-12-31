import { openBrain } from "./brain.js";
import { ANIMS, FRAMES, PALETTE } from "./sprites.js";
import { chirp } from "./voice.js";

const SAVE = "sandbox-pet";
const MINUTE = 60_000;
const FRAME_MS = 180;
const TALK_MS = 9000;

/** How long the reaction to a button lasts before its mood shows again */
const REACT_MS = 2400;

/** A need under this shows in red, as it does in the brain's moods */
const LOW = 0.35;

const STATUS = {
  asleep: "Asleep",
  bored: "Bored",
  dirty: "Needs a bath",
  fine: "Doing fine",
  happy: "Very happy",
  hungry: "Hungry",
  tired: "Sleepy",
};

const MOOD_ANIM = {
  asleep: "nap",
  bored: "wave",
  dirty: "idle",
  fine: "idle",
  happy: "wag",
  hungry: "cry",
  tired: "sleepy",
};

const ACT_ANIM = {
  feed: "bug",
  play: "hop",
  sleep: "sleepy",
  tap: "love",
  wash: "hop",
};

const REACTION_ANIM = {
  grumpy: "angry",
  noThanks: "alert",
  sleeping: "nap",
  tired: "sleepy",
};

// Drawn over it, in canvas pixels: mud while it's dirty, soap while it's washed
const MUD = [
  [8, 11],
  [12, 13],
  [10, 14],
  [7, 6],
  [13, 7],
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

const find = (id) => document.querySelector(`#${id}`);

const canvas = find("canvas");
const pen = canvas.getContext("2d");
const speech = find("speech");
const sound = find("sound");
const still = matchMedia("(prefers-reduced-motion: reduce)");

const brain = await openBrain("./pet.wasm");

let savedAt = Date.now();
let reaction = null;
let frame = 0;

const store = () => {
  localStorage.setItem(
    SAVE,
    JSON.stringify({ at: savedAt, pet: brain.save() })
  );
};

const hatch = () => {
  brain.hatch(crypto.getRandomValues(new Uint32Array(1))[0]);
  savedAt = Date.now();
  store();
};

const restore = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE) ?? "null");

    if (saved && Number.isFinite(saved.at) && brain.load(saved.pet)) {
      savedAt = saved.at;

      return;
    }
  } catch {
    // Not something this page wrote: start with a new one
  }

  hatch();
};

/** Lives through the minutes since the last look, keeping the odd seconds */
const catchUp = () => {
  const minutes = Math.floor((Date.now() - savedAt) / MINUTE);

  if (minutes < 0) {
    // The clock was moved back
    savedAt = Date.now();
  } else if (minutes > 0) {
    brain.tick(Math.min(minutes, 1_000_000));
    savedAt += minutes * MINUTE;
    store();
  }
};

const speak = (line, aloud) => {
  speech.textContent = line;

  if (aloud && sound.checked) {
    chirp(line);
  }
};

const dot = (x, y, color) => {
  pen.fillStyle = color;
  pen.fillRect(x, y, 1, 1);
};

const draw = () => {
  const mood = brain.mood();
  const name = reaction?.anim ?? MOOD_ANIM[mood];
  const frames = ANIMS[name];
  const rows = FRAMES[frames[still.matches ? 0 : frame % frames.length]];

  pen.clearRect(0, 0, canvas.width, canvas.height);

  for (const [y, row] of rows.entries()) {
    for (const [x, key] of [...row].entries()) {
      if (key !== ".") {
        dot(x + 3, y + 1, PALETTE[key]);
      }
    }
  }

  if (reaction?.act === "wash") {
    for (const [i, [x, y]] of SOAP.entries()) {
      dot(x, y + ((frame + i) % 2), "#ffffff");
    }
  } else if (mood === "dirty") {
    for (const [x, y] of MUD) {
      dot(x, y, "#8a6a4a");
    }
  }
};

const showWords = () => {
  const words = brain.words();

  find("count").textContent =
    `${words.filter((w) => w.known).length} of ${words.length}`;

  find("words").replaceChildren(
    ...words.map((w) => {
      const item = document.createElement("li");

      item.textContent = w.known ? `${w.own} = ${w.real}` : w.own;
      item.classList.toggle("is-known", w.known);

      return item;
    })
  );
};

const ageOf = (days) => {
  if (days === 0) {
    return "born today";
  }

  return days === 1 ? "1 day old" : `${days} days old`;
};

const show = () => {
  const mood = brain.mood();
  const days = Math.floor(brain.ageInMinutes() / 1440);

  find("status").textContent = `${STATUS[mood]}, ${ageOf(days)}`;
  find("sleep").textContent = mood === "asleep" ? "Wake up" : "Sleep";
  document
    .querySelector(".screen")
    .classList.toggle("is-asleep", mood === "asleep");

  for (const [need, level] of Object.entries(brain.needs())) {
    const bar = find(need);
    const percent = Math.round(level * 100);

    bar.ariaValueNow = String(percent);
    bar.style.setProperty("--level", `${percent}%`);
    bar.classList.toggle("is-low", level < LOW);
  }

  showWords();
  draw();
};

const react = (act) => {
  catchUp();

  const { reaction: how, says } = brain.act(act);

  store();
  reaction = {
    act: how === "happy" ? act : null,
    anim: how === "happy" ? ACT_ANIM[act] : REACTION_ANIM[how],
    until: Date.now() + REACT_MS,
  };
  frame = 0;
  speak(says, true);
  show();
};

const live = () => {
  catchUp();
  show();
};

for (const button of document.querySelectorAll("[data-act]")) {
  button.addEventListener("click", () => react(button.dataset.act));
}

const skip = (minutes) => {
  catchUp();
  brain.tick(minutes);
  store();
  reaction = null;
  speak(brain.say(), true);
  show();
};

for (const button of document.querySelectorAll("[data-skip]")) {
  button.addEventListener("click", () => skip(Number(button.dataset.skip)));
}

find("again").addEventListener("click", () => {
  // oxlint-disable-next-line no-alert -- the browser's own question will do in a test
  if (confirm("Start over with a new Tokkae? This one will be gone.")) {
    hatch();
    reaction = null;
    speak(brain.say(), true);
    show();
  }
});

// Another tab looked after it: carry on from there
addEventListener("storage", (event) => {
  if (event.key === SAVE) {
    restore();
    show();
  }
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    live();
  }
});

setInterval(() => {
  if (document.hidden) {
    return;
  }

  if (reaction && Date.now() > reaction.until) {
    reaction = null;
    frame = 0;
  }

  frame += 1;
  draw();
}, FRAME_MS);

setInterval(() => {
  if (!document.hidden && !reaction) {
    live();
    speak(brain.say(), false);
    store();
  }
}, TALK_MS);

restore();

live();

speak(brain.say(), false);
