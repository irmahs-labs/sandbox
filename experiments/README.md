# Experiments

One folder each, named as it should appear in the address:

```
experiments/pigeons/
  experiment.json   {"title": "Pigeons", "description": "A flock, in Blood"}
  site/             what is served at /pigeons/; needs an index.html
  ...               its source, in any language
```

`site/` holds finished files. An experiment in a language that needs a compiler (Blood, for example) is compiled on your computer and its output committed in `site/`, so the deploy never needs that compiler. Link files with relative paths (`./flock.wasm`), since the page lives under `/pigeons/`.

A folder that isn't ready is left out of the site with a warning; the others still deploy.
