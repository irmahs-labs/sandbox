import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

export interface Experiment {
  description: string;
  slug: string;
  title: string;
}

export interface Found {
  experiments: Experiment[];
  /** Folders left out, and why: one bad experiment never stops the others */
  skipped: { reason: string; slug: string }[];
}

/** What experiment.json holds */
const About = z.object({
  description: z.string().min(1),
  title: z.string().min(1),
});

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

const readExperiment = async (
  root: string,
  slug: string
): Promise<Experiment> => {
  if (!SLUG.test(slug)) {
    throw new Error("the folder's name must be lowercase-with-dashes");
  }

  const about = About.parse(
    JSON.parse(
      await readFile(path.join(root, slug, "experiment.json"), "utf-8")
    )
  );

  await stat(path.join(root, slug, "site", "index.html"));

  return { description: about.description, slug, title: about.title };
};

/** Every experiment under `root`, by name, and the folders that aren't ready */
export const findExperiments = async (root: string): Promise<Found> => {
  const entries = await readdir(root, { withFileTypes: true });

  const slugs = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted();

  const results = await Promise.allSettled(
    slugs.map((slug) => readExperiment(root, slug))
  );

  const found: Found = { experiments: [], skipped: [] };

  for (const [index, result] of results.entries()) {
    if (result.status === "fulfilled") {
      found.experiments.push(result.value);
    } else {
      found.skipped.push({
        reason: String(result.reason),
        slug: slugs[index] ?? "",
      });
    }
  }

  return found;
};
