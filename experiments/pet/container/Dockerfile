# The Blood compiler, and the Clang and linker it needs for WebAssembly.
# Only ../build.sh uses it: the sandbox's deploy never does.
FROM debian:trixie-slim

ARG BLOOD=0.0.28
ARG SHA256_arm64=657610f36a2c0b04148a651f2f1308f58ef304e11f2991a4b7e0ad2207db1bce
ARG SHA256_x86_64=6722f48ec0407017595c0539682077132385607710f1657e3766884a6483365b

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates clang curl lld \
  && rm -rf /var/lib/apt/lists/*

RUN case "$(uname -m)" in \
    aarch64) arch=arm64 sum=$SHA256_arm64 ;; \
    x86_64) arch=x86_64 sum=$SHA256_x86_64 ;; \
    *) echo "No Blood for $(uname -m)" >&2; exit 1 ;; \
  esac \
  && curl -fsSL -o /tmp/blood.tar.gz "https://github.com/anomalyco/blood/releases/download/v$BLOOD/blood-$BLOOD-linux-$arch.tar.gz" \
  && echo "$sum  /tmp/blood.tar.gz" | sha256sum -c - \
  && mkdir /opt/blood \
  && tar xzf /tmp/blood.tar.gz -C /opt/blood --no-same-owner \
  && rm /tmp/blood.tar.gz

ENV PATH=/opt/blood:$PATH
RUN useradd -m dev
USER dev
