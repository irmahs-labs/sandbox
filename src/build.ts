import { buildSite } from "./build-site.ts";

const { experiments, skipped } = await buildSite("experiments", "dist");

for (const { reason, slug } of skipped) {
  console.warn(`skipped ${slug}: ${reason}`);
}

console.log(`built ${experiments.length} experiment(s) into dist/`);
