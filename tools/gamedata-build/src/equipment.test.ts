import { test } from "node:test";
import assert from "node:assert/strict";
import { validateEquipment } from "@max-planner/gamedata";
import { normaliseEquipment, type CkEquipment } from "./equipment.ts";

const meta = { version: "test", sources: { clashking: "fixture" } };
const level = (
  n: number,
  shiny: number,
  glowy: number,
  starry: number,
  smith: number,
  hall: number,
) => ({
  level: n,
  upgrade_cost: { shiny_ore: shiny, glowy_ore: glowy, starry_ore: starry },
  required_blacksmith_level: smith,
  required_townhall: hall,
});
// Made up, in ClashKing's shape: each level lists the ore for the next one.
const items: CkEquipment[] = [
  {
    _id: 90000010,
    name: "Giant Gauntlet",
    rarity: "Epic",
    hero: "Barbarian King",
    levels: [level(3, 0, 0, 0, 2, 9), level(1, 120, 0, 0, 1, 8), level(2, 240, 20, 10, 1, 8)],
  },
  {
    _id: 90000000,
    name: "Barbarian Puppet",
    rarity: "Common",
    hero: "Barbarian King",
    levels: [level(1, 120, 0, 0, 1, 8)],
  },
];

test("equipment: the ore for a level is the one listed on the level below", () => {
  const file = normaliseEquipment(items, meta);
  assert.deepEqual(
    file.equipment.map((e) => e.id),
    [90000000, 90000010],
  );
  const gauntlet = file.equipment[1]!;
  assert.equal(gauntlet.rarity, "epic");
  assert.deepEqual(gauntlet.levels, [
    [1, 0, 0, 0, 1, 8],
    [2, 120, 0, 0, 1, 8],
    [3, 240, 20, 10, 2, 9],
  ]);
  const checked = validateEquipment(file);
  assert.ok(checked.ok, JSON.stringify(!checked.ok && checked.errors));
  assert.deepEqual(checked.value[1]!.levels[2], {
    level: 3,
    ore: { shiny: 240, glowy: 20, starry: 10 },
    blacksmith: 2,
    townHall: 9,
  });
});

test("equipment: the validator refuses gaps, ore on level 1 and falling requirements", () => {
  const file = normaliseEquipment(items, meta);
  const bad = structuredClone(file);
  bad.equipment[1]!.levels[0]![1] = 5;
  bad.equipment[1]!.levels[2]![4] = 0;
  bad.equipment[0]!.levels.push([3, 1, 0, 0, 1, 8]);
  const r = validateEquipment(bad);
  assert.equal(r.ok, false);
  const messages = !r.ok ? r.errors.map((e) => e.message).join(" | ") : "";
  assert.match(messages, /level 1 costs no ore/);
  assert.match(messages, /expected level 2/);
});
