import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { findExperiments } from "./experiments.ts";
import { homePage } from "./home.ts";

const ICON = "favicon.svg";

/** Writes the whole site to `out`: the home page, and each experiment's site/ */
export const buildSite = async (root: string, out: string) => {
  const found = await findExperiments(root);

  await rm(out, { force: true, recursive: true });
  await mkdir(out, { recursive: true });
  await Promise.all(
    found.experiments.map(({ slug }) =>
      cp(path.join(root, slug, "site"), path.join(out, slug), {
        recursive: true,
      })
    )
  );
  await cp(path.join(import.meta.dirname, ICON), path.join(out, ICON));
  await writeFile(path.join(out, "index.html"), homePage(found.experiments));

  return found;
};
