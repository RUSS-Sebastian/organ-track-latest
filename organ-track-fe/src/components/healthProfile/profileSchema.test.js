import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STEPS, schemaKeys, CONDITION_GROUPS } from "./profileSchema.js";

const fixture = JSON.parse(readFileSync(new URL("./schemaKeys.json", import.meta.url), "utf8"));

const filled = (label) =>
  Boolean(label) &&
  typeof label.en === "string" &&
  label.en.trim() !== "" &&
  typeof label.mm === "string" &&
  label.mm.trim() !== "";

const burmese = /[က-႟]/;

test("schemaKeys() deep-equals schemaKeys.json", () => {
  assert.deepEqual(schemaKeys(), fixture);
});

test("schemaKeys() keeps the section order of the form", () => {
  assert.deepEqual(Object.keys(schemaKeys()), Object.keys(fixture));
  assert.deepEqual(
    STEPS.map((s) => s.key),
    Object.keys(fixture),
  );
});

test("there are nine steps with titled items", () => {
  assert.equal(STEPS.length, 9);
  for (const step of STEPS) {
    assert.ok(filled(step.title), `title of ${step.key}`);
    assert.ok(step.items.length > 0);
  }
});

test("every label, hint and choice has English and Burmese text", () => {
  for (const step of STEPS) {
    for (const item of step.items) {
      const where = `${step.key}.${item.key}`;
      if (item.kind !== "derived") assert.ok(filled(item.label), `label of ${where}`);
      if (item.hint) assert.ok(filled(item.hint), `hint of ${where}`);
      for (const choice of item.choices ?? []) {
        assert.ok(choice.value !== undefined && choice.value !== "", `choice value of ${where}`);
        assert.ok(filled(choice.label), `choice label ${choice.value} of ${where}`);
      }
      for (const extra of item.extras ?? []) {
        assert.ok(filled(extra.label), `extra label ${extra.key} of ${where}`);
        for (const choice of extra.choices ?? []) {
          assert.ok(filled(choice.label), `extra choice ${choice.value} of ${where}.${extra.key}`);
        }
      }
      for (const field of item.fields ?? []) {
        assert.ok(filled(field.label), `field label ${field.key} of ${where}`);
      }
    }
  }
});

test("Burmese text uses Burmese script", () => {
  for (const step of STEPS) {
    assert.ok(burmese.test(step.title.mm), `title of ${step.key}`);
    for (const item of step.items) {
      if (item.kind === "derived") continue;
      assert.ok(burmese.test(item.label.mm), `label of ${step.key}.${item.key}`);
    }
  }
});

test("every condition item belongs to a known group", () => {
  const conditions = STEPS.find((s) => s.key === "conditions");
  for (const item of conditions.items) {
    if (item.kind === "none_groups") continue;
    assert.ok(CONDITION_GROUPS.includes(item.group), `group of ${item.key}`);
  }
  for (const group of CONDITION_GROUPS) {
    assert.ok(
      conditions.items.some((i) => i.group === group),
      `items in group ${group}`,
    );
  }
});

test("number items carry the same ranges as the backend", () => {
  const item = (section, key) => STEPS.find((s) => s.key === section).items.find((i) => i.key === key);
  assert.equal(item("body", "height_cm").min, 50);
  assert.equal(item("body", "height_cm").max, 250);
  assert.equal(item("body", "weight_kg").min, 10);
  assert.equal(item("body", "weight_kg").max, 300);
  assert.equal(item("body", "waist_cm").min, 40);
  assert.equal(item("body", "waist_cm").max, 200);
  assert.equal(item("sex_health", "pregnancy_weeks").max, 42);
  assert.equal(item("sex_health", "menopause_age").min, 20);
  assert.equal(item("sex_health", "menopause_age").max, 70);
  const sugar = item("readings", "sugar");
  assert.equal(sugar.fields.find((f) => f.key === "fasting_mg_dl").max, 900);
  assert.equal(sugar.fields.find((f) => f.key === "hba1c").min, 3);
});
