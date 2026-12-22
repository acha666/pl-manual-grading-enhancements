const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  createPage,
  fireDOMContentLoaded,
  loadBundle,
} = require("./fixtures.cjs");

const KEY = "pl.manualGradingEnhancements.settings.v1";
const pause = () => new Promise((resolve) => setTimeout(resolve, 20));

const block = (number, badges) => `
  <div data-testid="submission-block">
    <h2>Submitted answer ${number}</h2>
    <div data-testid="submission-status">
      ${badges.map((text) => `<span class="badge"> ${text}</span>`).join("<br />")}
    </div>
    <button type="button" data-bs-toggle="collapse" data-bs-target="#submission-${number}-body">Toggle</button>
    <div class="collapse js-submission-body" id="submission-${number}-body"></div>
  </div>`;

/** Submissions are given newest first, as PrairieLearn renders them. */
function setup(statuses, { settings } = {}) {
  const dom = createPage();
  const { window } = dom;
  const { document } = window;
  const blocks = statuses.map((badges, index) =>
    block(statuses.length - index, [badges].flat()),
  );
  document.querySelector("#response-column").innerHTML =
    blocks[0] +
    `<button type="button" data-bs-toggle="collapse" data-bs-target="#more">More</button>
     <div class="collapse" id="more">${blocks.slice(1).join("")}</div>`;
  window.CSS ??= { escape: (value) => value };
  window.bootstrap.Modal = class Modal {
    constructor(element) {
      this.element = element;
      element.addEventListener("click", (event) => {
        if (event.target.closest('[data-bs-dismiss="modal"]')) this.hide();
      });
    }
    show() {
      this.element.classList.add("show");
    }
    hide() {
      if (!this.element.classList.contains("show")) return;
      this.element.classList.remove("show");
      this.element.dispatchEvent(
        new window.Event("hidden.bs.modal", { bubbles: true }),
      );
    }
    dispose() {}
  };
  if (settings) window.localStorage.setItem(KEY, JSON.stringify(settings));
  loadBundle(window);
  fireDOMContentLoaded(window);
  return { window, document };
}

const dialogs = (document) =>
  document.querySelectorAll(".plmge-best-submission.show");

test("shows both scores, preferring the most recent of equal best submissions", () => {
  const { document } = setup([
    ["manual grading: waiting for grading", "auto-grading: 0%"],
    "invalid, not gradable",
    "100%",
    "47%",
    "100%",
  ]);
  assert.equal(dialogs(document).length, 1);
  const text = dialogs(document)[0].textContent;
  assert.match(text, /Latest: Submitted answer 5 \(0%\)/);
  assert.match(text, /Best: Submitted answer 3 \(100%\)/);
});

for (const [label, statuses, shown] of [
  ["latest is best", ["100%", "47%"], false],
  ["latest result is pending", ["auto-grading: waiting", "100%"], false],
  [
    "older manual scores are ignored",
    ["50%", ["manual grading: 90%", "auto-grading: 20%"]],
    false,
  ],
  ["scores compare numerically", ["9%", "10%"], true],
  ["latest was only saved", ["saved, not graded", "47%"], true],
])
  test(label, () => {
    const { document } = setup(statuses);
    assert.equal(dialogs(document).length, shown ? 1 : 0);
    assert.equal(document.querySelector(".plmge-feature-messages"), null);
  });

test("viewing the best submission follows it until its content is rendered", async () => {
  const { document, window } = setup(["0%", "20%", "100%", "50%"]);
  const clicks = [];
  for (const toggle of document.querySelectorAll('[data-bs-toggle="collapse"]'))
    toggle.addEventListener("click", () =>
      clicks.push(toggle.dataset.bsTarget),
    );
  const best = document.querySelectorAll('[data-testid="submission-block"]')[2];
  const body = best.querySelector(".js-submission-body");
  body.classList.add("render-pending");
  const scrolled = [];
  window.HTMLElement.prototype.scrollIntoView = function () {
    scrolled.push(this);
  };
  document.querySelector("[data-plmge-view-best]").click();
  assert.deepEqual(clicks, ["#more", "#submission-2-body"]);
  assert.equal(document.querySelector(".plmge-best-submission"), null);
  assert.deepEqual(scrolled, [best]);
  document.querySelector("#more").classList.add("show");
  body.classList.add("show");
  await pause();
  assert.equal(scrolled.length, 2);
  // PrairieLearn swaps in a new card once the content has been fetched.
  const rendered = best.cloneNode(true);
  rendered
    .querySelector(".js-submission-body")
    .classList.remove("render-pending");
  best.replaceWith(rendered);
  await pause();
  assert.equal(scrolled.length, 3);
  assert.equal(scrolled[2], rendered);
  rendered.querySelector(".js-submission-body").classList.remove("show");
  await pause();
  assert.equal(scrolled.length, 3);
});

test("the option disables the dialog and can turn it on", () => {
  const { document } = setup(["0%", "100%"], {
    settings: { bestSubmissionAlert: false },
  });
  assert.equal(dialogs(document).length, 0);
  document.querySelector('[data-setting="bestSubmissionAlert"]').click();
  assert.equal(dialogs(document).length, 1);
  document.querySelector('[data-setting="bestSubmissionAlert"]').click();
  assert.equal(document.querySelector(".plmge-best-submission"), null);
});
