/** Tokkae's voice: a chirp for each syllable, made on the spot. */
const VOWELS = /[aeiouy]+/gu;
const SYLLABLE = 0.11;

/** A hint of a voice, however long the line */
const MOST = 6;

let audio = null;

/** `growth` from 0 to 1: the older she is, the lower her voice */
export const chirp = (line, growth) => {
  // Browsers only allow sound after a click, which is when this is first called
  audio ??= new AudioContext();

  const syllables = (line.toLowerCase().match(VOWELS) ?? ["z"]).slice(0, MOST);

  for (const [i, vowel] of syllables.entries()) {
    const start = audio.currentTime + i * SYLLABLE;

    const pitch =
      (420 + ((vowel.codePointAt(0) ?? 0) % 7) * 70) * (1.35 - growth * 0.6);

    const tone = audio.createOscillator();
    const volume = audio.createGain();

    tone.type = "triangle";
    tone.frequency.setValueAtTime(pitch, start);
    tone.frequency.exponentialRampToValueAtTime(pitch * 1.3, start + 0.05);
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + SYLLABLE);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + SYLLABLE);
  }
};
