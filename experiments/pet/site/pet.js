import { openBrain, STAGES } from "./brain.js";
import { openModel } from "./model.gen.js";
import { openPixels } from "./pixels.js";
import { chirp } from "./voice.js";

const SAVE = "sandbox-pet";
const MINUTE = 60_000;

/** In minutes */
const DAY = 1440;
const REACT_CHECK_MS = 200;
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

const STAGE = {
  adult: "Grown-up",
  egg: "Egg",
  hatchling: "Hatchling",
  little: "Little gecko",
  young: "Young gecko",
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

const find = (id) => document.querySelector(`#${id}`);

const speech = find("speech");
const sound = find("sound");
const still = matchMedia("(prefers-reduced-motion: reduce)");

/** The 3D model, or the pixels where the browser has no WebGL */
const openBody = () => {
  try {
    return openModel(find("canvas"), still);
  } catch {
    // A canvas that was asked for WebGL can't draw pixels: take a new one
    const fresh = find("canvas").cloneNode();

    find("canvas").replaceWith(fresh);

    return openPixels(fresh, still);
  }
};

const brain = await openBrain("./pet.wasm");
const body = openBody();

let savedAt = Date.now();
let reaction = null;

const store = () => {
  localStorage.setItem(
    SAVE,
    JSON.stringify({ at: savedAt, pet: brain.save() })
  );
};

const startOver = () => {
  brain.lay(crypto.getRandomValues(new Uint32Array(1))[0]);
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

  startOver();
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
  body.talk?.(line.length * 60);

  if (aloud && sound.checked) {
    chirp(line, brain.growth());
  }
};

/** `again` starts the pose over, for the same button pressed twice */
const draw = (again = false) => {
  const mood = brain.mood();
  const stage = brain.stage();
  const calm = stage === "egg" ? "idle" : MOOD_ANIM[mood];

  body.show({
    again,
    anim: reaction?.anim ?? calm,
    growth: brain.growth(),
    muddy: mood === "dirty",
    soapy: reaction?.act === "wash",
    stage,
  });
};

const showStages = (now) => {
  find("stages").replaceChildren(
    ...STAGES.map((stage) => {
      const item = document.createElement("li");

      item.textContent = STAGE[stage];
      item.classList.toggle(
        "is-past",
        STAGES.indexOf(stage) < STAGES.indexOf(now)
      );

      if (stage === now) {
        item.ariaCurrent = "step";
      }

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
  const days = Math.floor(brain.ageInMinutes() / DAY);

  const stage = brain.stage();

  find("status").textContent =
    stage === "egg"
      ? "An egg! Pet it to keep it warm"
      : `${STATUS[mood]}, ${ageOf(days)}`;
  find("pet").ariaLabel = stage === "egg" ? "Pet the egg" : "Pet Tokkae";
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

  // An egg can only be petted
  for (const button of document.querySelectorAll(".keys button")) {
    button.disabled = stage === "egg";
  }

  find("grow").disabled = stage === "adult";
  showStages(stage);
  draw();
};

const react = (act) => {
  catchUp();

  const before = brain.stage();
  const { reaction: how, says } = brain.act(act);
  const hasGrown = brain.stage() !== before;

  store();
  reaction = {
    act: how === "happy" ? act : null,
    anim: how === "happy" ? ACT_ANIM[act] : REACTION_ANIM[how],
    until: Date.now() + REACT_MS,
  };
  speak(hasGrown ? brain.announce() : says, true);
  show();
  draw(true);
};

/** Carries on to now; true if she has reached a new age, and said so */
const live = () => {
  const before = brain.stage();

  catchUp();

  const hasGrown = brain.stage() !== before;

  if (hasGrown) {
    speak(brain.announce(), false);
  }

  show();

  return hasGrown;
};

for (const button of document.querySelectorAll("[data-act]")) {
  button.addEventListener("click", () => react(button.dataset.act));
}

const skip = (minutes) => {
  catchUp();

  const before = brain.stage();

  // The brain counts an absence as three days at most: go there in days
  for (let left = minutes; left > 0; left -= DAY) {
    brain.tick(Math.min(left, DAY));
  }

  store();
  reaction = null;
  speak(brain.stage() === before ? brain.say() : brain.announce(), true);
  show();
};

for (const button of document.querySelectorAll("[data-skip]")) {
  button.addEventListener("click", () => skip(Number(button.dataset.skip)));
}

find("grow").addEventListener("click", () => {
  catchUp();
  skip(brain.minutesToNextStage());
});

find("again").addEventListener("click", () => {
  // oxlint-disable-next-line no-alert -- the browser's own question will do in a test
  if (confirm("Start over with a new Tokkae? This one will be gone.")) {
    startOver();
    reaction = null;
    speak(brain.say(), true);
    show();
  }
});

// Another tab looked after her: carry on from there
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
  if (reaction && Date.now() > reaction.until) {
    reaction = null;
    draw();
  }
}, REACT_CHECK_MS);

setInterval(() => {
  if (!document.hidden && !reaction) {
    if (!live()) {
      speak(brain.say(), false);
    }

    store();
  }
}, TALK_MS);

restore();

if (!live()) {
  speak(brain.say(), false);
}
