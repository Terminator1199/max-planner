import { test } from "node:test";
import assert from "node:assert/strict";
import type { Equipment } from "@max-planner/gamedata";
import { oresBetween, sumOres } from "./ores.ts";

const row = (level: number, shiny: number, glowy: number, starry: number, blacksmith: number) => ({
  level,
  ore: { shiny, glowy, starry },
  blacksmith,
  townHall: 8 + blacksmith,
});
const gauntlet: Equipment = {
  id: 1,
  name: "Test Gauntlet",
  hero: "Barbarian King",
  rarity: "epic",
  levels: [row(1, 0, 0, 0, 1), row(2, 120, 0, 0, 1), row(3, 240, 20, 0, 2), row(4, 400, 0, 10, 3)],
};

test("ores: the sum of each level above the start, up to and including the end", () => {
  assert.deepEqual(oresBetween(gauntlet, 1, 4).ore, { shiny: 760, glowy: 20, starry: 10 });
  assert.deepEqual(oresBetween(gauntlet, 2, 3).ore, { shiny: 240, glowy: 20, starry: 0 });
  const need = oresBetween(gauntlet, 2, 4);
  assert.equal(need.blacksmith, 3, "the end level's Blacksmith");
  assert.equal(need.townHall, 11);
});

test("ores: nothing for the same level or going down, and levels are clamped", () => {
  assert.deepEqual(oresBetween(gauntlet, 3, 3).ore, { shiny: 0, glowy: 0, starry: 0 });
  assert.deepEqual(oresBetween(gauntlet, 4, 2).ore, { shiny: 0, glowy: 0, starry: 0 });
  const wide = oresBetween(gauntlet, -5, 99);
  assert.deepEqual([wide.from, wide.to], [1, 4]);
  assert.deepEqual(wide.ore, oresBetween(gauntlet, 1, 4).ore);
});

test("ores: totals add up", () => {
  assert.deepEqual(
    sumOres([
      { shiny: 1, glowy: 2, starry: 3 },
      { shiny: 10, glowy: 0, starry: 1 },
    ]),
    { shiny: 11, glowy: 2, starry: 4 },
  );
});
