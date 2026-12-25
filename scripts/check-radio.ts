import assert from "node:assert/strict";
import { nextRadioIndex } from "../client/src/lib/radio-keyboard.ts";

assert.equal(nextRadioIndex("ArrowRight", 0, 5), 1);
assert.equal(nextRadioIndex("ArrowDown", 4, 5), 0);
assert.equal(nextRadioIndex("ArrowLeft", 0, 5), 4);
assert.equal(nextRadioIndex("ArrowUp", 2, 5), 1);
assert.equal(nextRadioIndex("Home", 3, 5), 0);
assert.equal(nextRadioIndex("End", 1, 5), 4);
assert.equal(nextRadioIndex("Enter", 1, 5), null);
assert.equal(nextRadioIndex("ArrowRight", 0, 0), null);
assert.equal(nextRadioIndex("ArrowRight", 2, 2), null);

console.log("Radio keyboard checks passed");
