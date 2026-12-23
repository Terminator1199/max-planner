// Pinned equipment numbers, checked against public sources (December 2026):
// - Supercell, "An all-new Equipment rarity" (17 Nov 2026): maxing an Epic today takes
//   3,720 Glowy and 480 Starry Ore.
// - Sportskeeda's Meteor Staff table: level 9 costs 1,800 Shiny, 200 Glowy, 10 Starry;
//   level 21 costs 3,000 Shiny, 600 Glowy, 100 Starry.
import assert from "node:assert/strict";
import { test } from "node:test";
import file from "../files/equipment.json" with { type: "json" };
import { validateEquipment } from "./validate.ts";

const result = validateEquipment(file);
const all = result.ok ? result.value : [];
const byName = (name: string) => all.find((e) => e.name === name)!;
const total = (name: string, from: number, to: number) => {
  const t = { shiny: 0, glowy: 0, starry: 0 };
  for (const l of byName(name).levels) {
    if (l.level <= from || l.level > to) continue;
    t.shiny += l.ore.shiny;
    t.glowy += l.ore.glowy;
    t.starry += l.ore.starry;
  }
  return t;
};

test("equipment.json validates: 43 pieces, Commons to 18 without Starry, Epics to 27", () => {
  assert.ok(result.ok, JSON.stringify(!result.ok && result.errors));
  assert.equal(all.length, 43);
  for (const e of all) {
    if (e.rarity === "common") {
      assert.equal(e.levels.length, 18, e.name);
      assert.ok(
        e.levels.every((l) => l.ore.starry === 0),
        e.name,
      );
    } else assert.equal(e.levels.length, 27, e.name);
  }
});

test("maxing matches Supercell's totals for today's Epics", () => {
  assert.deepEqual(total("Giant Gauntlet", 1, 27), { shiny: 56060, glowy: 3720, starry: 480 });
  assert.deepEqual(total("Meteor Staff", 1, 27), { shiny: 56060, glowy: 3720, starry: 480 });
  assert.deepEqual(total("Barbarian Puppet", 1, 18), { shiny: 27260, glowy: 1920, starry: 0 });
});

test("single levels match published tables", () => {
  const staff = byName("Meteor Staff").levels;
  assert.deepEqual(staff[8]!.ore, { shiny: 1800, glowy: 200, starry: 10 });
  assert.deepEqual(staff[20]!.ore, { shiny: 3000, glowy: 600, starry: 100 });
  assert.deepEqual(byName("Barbarian Puppet").levels[2]!.ore, { shiny: 240, glowy: 20, starry: 0 });
  // The example from the request: Giant Gauntlet from 20 to 25.
  assert.deepEqual(total("Giant Gauntlet", 20, 25), { shiny: 16000, glowy: 1200, starry: 220 });
});
