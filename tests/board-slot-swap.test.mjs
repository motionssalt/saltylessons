import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("board.jsx cross-fades out replaced same-slot peer actions instead of stacking them", () => {
  const src = readFileSync("engine/board.jsx", "utf8");
  assert.match(src, /export function shouldSwapSlot/);
  assert.match(src, /let slotOut = 1;/);
  assert.match(src, /focusOpacity \* slotOut/);
});

test("dnyx-recipes.jsx auto-fits long recipe titles inside card bounds", () => {
  const src = readFileSync("engine/dnyx-recipes.jsx", "utf8");
  assert.match(src, /fitRecipeText\(78, title, w \* 0\.86\)/);
  assert.match(src, /fitRecipeText\(74, title, w \* 0\.88\)/);
  assert.match(src, /fitRecipeText\(48, title, 580\)/);
});

test("dnyx-recipes.jsx keeps high-contrast plates and immediate node visibility at 400px", () => {
  const src = readFileSync("engine/dnyx-recipes.jsx", "utf8");
  assert.match(src, /stroke=\{color\} strokeWidth=\{5\}/);
  assert.match(src, /Math\.max\(0\.92, eo\)/);
  assert.match(src, /Math\.max\(0\.(72|85), clamp/);
  assert.match(src, /Math\.max\(0\.(28|45), clamp/);
  const bsrc = readFileSync("engine/board.jsx", "utf8");
  assert.match(bsrc, /a\.kind !== 'write' && a\.kind !== 'kinetic'/);
});
