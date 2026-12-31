import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildSite } from "./build-site.ts";

let folder = "";

const add = async (slug: string, about: string) => {
  const site = path.join(folder, "experiments", slug, "site");

  await mkdir(site, { recursive: true });
  await writeFile(path.join(site, "index.html"), `page of ${slug}`);
  await writeFile(path.join(site, "..", "experiment.json"), about);
};

const build = () =>
  buildSite(path.join(folder, "experiments"), path.join(folder, "dist"));

const built = (file: string) =>
  readFile(path.join(folder, "dist", file), "utf-8");

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), "sandbox-"));
  await mkdir(path.join(folder, "experiments"));
});

afterEach(async () => {
  await rm(folder, { force: true, recursive: true });
});

describe("buildSite", () => {
  it("builds a home page with no experiments", async () => {
    await build();

    expect(await built("index.html")).toContain("No experiments yet.");
  });

  it("gives the site its tab icon", async () => {
    await build();

    expect(await built("index.html")).toContain('href="/favicon.svg"');
    expect(await built("favicon.svg")).toContain("<svg");
  });

  it("copies an experiment and lists it, with its text escaped", async () => {
    await add("pigeons", '{"title":"Pigeons <3","description":"A flock"}');
    await build();

    expect(await built("pigeons/index.html")).toBe("page of pigeons");
    expect(await built("index.html")).toContain(
      '<a href="/pigeons/">Pigeons &lt;3</a>'
    );
  });

  it("leaves out a broken experiment and still builds the others", async () => {
    await add("broken", "not json");
    await add("pigeons", '{"title":"Pigeons","description":"A flock"}');

    const { experiments, skipped } = await build();

    expect(experiments.map(({ slug }) => slug)).toEqual(["pigeons"]);
    expect(skipped.map(({ slug }) => slug)).toEqual(["broken"]);
  });
});
