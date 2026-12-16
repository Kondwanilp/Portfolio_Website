import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
async function source(file: string) {
  return readFile(new URL(file, root), "utf8");
}

test("the lab bench maps all six real pages to explicit liquid specimens", async () => {
  const component = await source("app/components/LabBenchHome.tsx");
  for (const route of ["/about", "/research", "/experience", "/leadership", "/journal", "/extras"])
    assert.ok(component.includes(`href: "${route}"`), `Missing vial route ${route}`);
  assert.match(component, /liquid:/);
  assert.match(component, /aria-label=.*Analyze/);
});

test("the welcome scene communicates one action and avoids decorative filler", async () => {
  const component = await source("app/components/LabBenchHome.tsx");
  assert.match(component, /Pick a vial to analyze it/);
  assert.match(component, /Analyzing/);
  assert.doesNotMatch(component, /QuietCells|kw-soft-cells|Explore the Lab|Biology, Technology/);
  assert.match(component, /kw-microscope/);
  assert.match(component, /kw-pipette/);
});

test("navigation motion remains optional, accessible and origin-aware", async () => {
  const [home, journey, css] = await Promise.all([
    source("app/components/LabBenchHome.tsx"),
    source("app/components/LabJourney.tsx"),
    source("app/lab-bench.css"),
  ]);
  assert.match(home, /prefers-reduced-motion: reduce/);
  assert.match(home, /getBoundingClientRect/);
  assert.match(journey, /--iris-x/);
  assert.match(journey, /RouteWatcher/);
  assert.match(journey, /<Suspense/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /grid-template-columns: repeat\(3,/);
});

test("the interface uses the owner's name and keeps the resume action", async () => {
  const [nav,toolbar] = await Promise.all([
    source("app/components/SiteNavigation.tsx"),
    source("app/components/WorkspaceToolbar.tsx"),
  ]);
  assert.match(nav, /Kondwani Levy Phiri/);
  assert.match(toolbar, /resume/);
});
