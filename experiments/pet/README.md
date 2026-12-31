# Community pet

Tokkae as a Tamagotchi, raised from an egg to a lady of society, at `/pet/`. A test of the [Blood](https://github.com/anomalyco/blood) language: her brain (needs, moods, growing up, speech) is compiled from `blood/` to WebAssembly. Three.js draws her, and plain JavaScript handles the buttons.

```
blood/       the brain and its tests
container/   the Blood compiler, in a container
build.sh     checks, tests and compiles blood/ into site/pet.wasm
model/       Tokkae in 3D, and build.sh to bundle her into site/model.gen.js
site/        what is served
```

After changing anything in `blood/`, run `./build.sh` (it needs Docker) and commit `site/pet.wasm` with it: the deploy doesn't compile Blood, and CI doesn't run its tests. After changing anything in `model/`, run `./model/build.sh` and commit `site/model.gen.js`.

- Needs run down with time, also while the page is closed, for three days at most. She never dies.
- She grows up in a week: an egg for ten minutes (less if petted), a hatchling in her shell for a day, a little gecko until day 3, a young one until day 7, then a grown-up. Her size and her flower follow little by little.
- Each age has its own lines, from "Yum!" to the manners of a Regency ballroom, all in `blood/speech.blood`.
- She is saved in the browser's local storage. There is no server: one pet per browser.
- She is the landing page's Tokkae: `model/gecko.ts`, `parts.ts`, `palette.ts` and `room.ts` come from `src/lib/tokkae-3d/` in irmahs-labs/landing-page. How she grows, the egg and shell, the poses and what floats around her are the pet's own.
- A browser without WebGL shows her in pixels, from `site/sprites.js`, exported from `src/lib/tokkae.ts` there.
- Blood is pinned to 0.0.28. It changes often without staying compatible.
