#!/bin/sh
# Bundles the model, with the parts of Three.js it uses, into
# site/model.gen.js. Run it after changing anything here.
set -eu
cd "$(dirname "$0")/../../.."

npx rolldown experiments/pet/model/index.ts --format esm --minify \
  --file experiments/pet/site/model.gen.js
cp node_modules/three/LICENSE experiments/pet/site/three.LICENSE.txt
