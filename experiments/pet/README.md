# Community pet

Tokkae as a Tamagotchi that talks like a Furby, at `/pet/`. A test of the [Blood](https://github.com/anomalyco/blood) language: its brain (needs, moods, words) is compiled from `blood/` to WebAssembly, and plain JavaScript draws it and handles the buttons.

```
blood/       the brain and its tests
container/   the Blood compiler, in a container
build.sh     checks, tests and compiles blood/ into site/pet.wasm
site/        what is served
```

After changing anything in `blood/`, run `./build.sh` (it needs Docker) and commit `site/pet.wasm` with it: the deploy doesn't compile Blood, and CI doesn't run its tests.

- Needs run down with time, also while the page is closed, for three days at most. It never dies.
- It learns a real word for every two times it is cared for when it needed it.
- It is saved in the browser's local storage. There is no server: one pet per browser, and every line it says is in `blood/speech.blood`.
- `site/sprites.js` is exported from `src/lib/tokkae.ts` in irmahs-labs/landing-page.
- Blood is pinned to 0.0.28. It changes often without staying compatible.
