#!/bin/sh
# Checks, tests and compiles the brain with the Blood in the container, which
# has no network and sees only this folder. Run it after changing blood/.
set -eu
cd "$(dirname "$0")"

IMAGE=bloodbox:0.0.28

docker image inspect "$IMAGE" >/dev/null 2>&1 || docker build -t "$IMAGE" container

docker run --rm --network none -v "$PWD/blood:/src:ro" "$IMAGE" sh -c '
  cp -r /src /tmp/pet && cd /tmp/pet
  { blood check && blood lint && blood test &&
    blood build pet.main --target wasm32-unknown-unknown --emit cdylib --opt z -o /tmp/pet.wasm; } >&2
  cat /tmp/pet.wasm
' >site/pet.wasm.new

mv site/pet.wasm.new site/pet.wasm
ls -l site/pet.wasm
