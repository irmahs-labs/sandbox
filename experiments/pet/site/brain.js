/**
 * The door to Tokkae's brain, pet.wasm, compiled from ../blood. The pet is
 * nine 32-bit numbers in the module's memory; text comes back through a small
 * buffer.
 */
const NUMBERS = 9;
const TEXT_BYTES = 128;
const ALIGN = 16;

// Where each number is, in the order of `Pet` in pet.blood
const FOOD = 2;
const ENERGY = 3;
const FUN = 4;
const CLEAN = 5;
const AGE = 7;

const FULL = 10_000;

/** In the order the brain numbers them */
export const ACTS = ["feed", "play", "wash", "sleep", "tap"];
const REACTIONS = ["happy", "noThanks", "sleeping", "grumpy", "tired"];
const MOODS = ["asleep", "hungry", "tired", "dirty", "bored", "happy", "fine"];

export const STAGES = ["egg", "hatchling", "little", "young", "adult"];

/** What `pet_growth` says of a grown-up */
const GROWN = 1000;

export const openBrain = async (url) => {
  const { instance } = await WebAssembly.instantiateStreaming(fetch(url));
  const blood = instance.exports;

  blood.__wasm_call_ctors();

  const pet = blood.blood_alloc(NUMBERS * 4, ALIGN);
  const text = blood.blood_alloc(TEXT_BYTES, ALIGN);

  if (pet === 0 || text === 0) {
    throw new Error("The brain has no memory left");
  }

  // Made anew each time: memory that grows leaves old views empty
  const numbers = () => new Uint32Array(blood.memory.buffer, pet, NUMBERS);

  const read = (length) =>
    new TextDecoder().decode(new Uint8Array(blood.memory.buffer, text, length));

  return {
    act: (name) => {
      const action = ACTS.indexOf(name);
      const reaction = blood.pet_act(pet, action);

      return {
        reaction: REACTIONS[reaction],
        says: read(blood.pet_answer(pet, action, reaction, text, TEXT_BYTES)),
      };
    },
    ageInMinutes: () => numbers()[AGE],
    announce: () => read(blood.pet_announce(pet, text, TEXT_BYTES)),
    /** From 0, just hatched, to 1, grown up */
    growth: () => blood.pet_growth(pet) / GROWN,
    /** A new egg */
    lay: (seed) => blood.pet_lay(pet, seed),
    /** Puts a saved pet back; false, changing nothing it can keep, if damaged */
    load: (saved) => {
      if (!Array.isArray(saved) || saved.length !== NUMBERS) {
        return false;
      }

      numbers().set(saved);

      return blood.pet_is_sound(pet) === 1;
    },
    mood: () => MOODS[blood.pet_mood(pet)],
    /** Each need from 0 to 1 */
    needs: () => {
      const now = numbers();

      return {
        clean: now[CLEAN] / FULL,
        energy: now[ENERGY] / FULL,
        food: now[FOOD] / FULL,
        fun: now[FUN] / FULL,
      };
    },
    save: () => [...numbers()],
    minutesToNextStage: () => blood.pet_until_next(pet),
    say: () => read(blood.pet_say(pet, text, TEXT_BYTES)),
    stage: () => STAGES[blood.pet_stage(pet)],
    tick: (minutes) => blood.pet_tick(pet, minutes),
  };
};
