const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  createPage,
  fireDOMContentLoaded,
  loadBundle,
  submit,
} = require("./fixtures.cjs");

// Markup from PrairieLearn's nested rubric groups (PrairieLearn#16487, #16516).
const nativeItem = (id, description, key) => `<div class="pb-1">
  <label class="js-selectable-rubric-item-label rubric-tree-item d-flex">
    <span class="rubric-item-controls">
      <input type="checkbox" class="js-selectable-rubric-item" name="rubric_item_selected_manual" value="${id}" data-key-binding="${key}" />
      <kbd class="pl-kbd rubric-item-key"><span>${key}</span></kbd>
    </span>
    <div class="flex-grow-1"><div data-testid="rubric-item-description">${description}</div></div>
    <span><strong><span data-testid="rubric-item-points">[+1]</span></strong></span>
  </label>
</div>`;
const nativeGroup = (
  name,
  items,
) => `<div class="pb-1" data-testid="rubric-group">
  <button type="button" aria-expanded="true">${name}</button>
  <div class="rubric-tree-children">${items}</div>
</div>`;

const PREFIXED =
  nativeGroup(
    "Style",
    nativeItem("n1", "[Opening] Good (2/2)", 1) +
      nativeItem("n2", "[Opening] Bad (0/2)", 2),
  ) + nativeGroup("Code", nativeItem("n3", "[Headers] Good", 3));

test("native groups with bracketed items keep grading available and explain why", () => {
  const { window } = createPage({ activeRubric: false });
  const { document } = window;
  document
    .querySelector('input[name="submission_id"]')
    .insertAdjacentHTML("afterend", PREFIXED);
  loadBundle(window);
  fireDOMContentLoaded(window);
  const form = document.querySelector('form[name="manual-grading-form"]');
  const button = form.querySelector('[value="add_manual_grade"]');
  assert.notEqual(
    document.documentElement.dataset.plManualGradingEnhancements,
    "failed",
  );
  assert.equal(button.disabled, false);
  assert.equal(document.querySelector(".plmge-criterion"), null);
  assert.equal(document.querySelector(".plmge-feature-messages"), null);
  assert.equal(document.querySelectorAll(".plmge-native-groups").length, 1);
  assert.equal(
    document.querySelector('[data-testid="rubric-item-description"]')
      .textContent,
    "[Opening] Good (2/2)",
  );

  // Other features still work, and nothing requires a selection.
  assert.ok(document.querySelector(".plmge-options"));
  assert.ok(document.querySelector(".plmge-score.text-success"));
  assert.equal(submit(form, button), true);
  assert.equal(
    form.querySelector('[name="submission_note"]').value,
    "Graded by: Ada Lovelace",
  );
});
