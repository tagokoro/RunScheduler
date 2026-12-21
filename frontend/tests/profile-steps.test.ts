import assert from "node:assert/strict";
import { test } from "node:test";
import {
  availabilityLabel,
  firstStepWithError,
  isValidWeeklyAvailability,
  PROFILE_STEPS,
  profileStepIndex,
} from "../src/lib/profile-steps";

test("every profile field belongs to exactly one step", () => {
  const fields = PROFILE_STEPS.flatMap((step) => step.fields);
  assert.deepEqual([...fields].sort(), [
    "age",
    "best_5k_seconds",
    "best_full_seconds",
    "best_half_seconds",
    "race_date",
    "target_race_type",
    "target_time_seconds",
    "weight",
  ]);
  assert.equal(PROFILE_STEPS.at(-1)?.id, "confirm");
});

test("step links fall back to the first step for unknown ids", () => {
  assert.equal(profileStepIndex("schedule"), 3);
  assert.equal(profileStepIndex(undefined), 0);
  assert.equal(profileStepIndex("unknown"), 0);
});

test("submit errors jump to the earliest step that contains them", () => {
  assert.equal(firstStepWithError(["weight", "race_date"]), 0);
  assert.equal(firstStepWithError(["best_half_seconds"]), 2);
  assert.equal(firstStepWithError(["root"]), null);
});

test("weekly availability allows unset, rest days and whole minutes up to a day", () => {
  assert.equal(
    isValidWeeklyAvailability({ monday: null, tuesday: 0, sunday: 1440 }),
    true,
  );
  for (const minutes of [-1, 1441, 30.5, Number.NaN])
    assert.equal(isValidWeeklyAvailability({ monday: minutes }), false);
  assert.equal(availabilityLabel(undefined), "未設定");
  assert.equal(availabilityLabel(0), "休み");
  assert.equal(availabilityLabel(45), "45分");
});
