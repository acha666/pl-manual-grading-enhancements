import { SELECTORS } from "../core/config.js";
import { requireCondition } from "../core/dom.js";
import { readSubmissions } from "../core/submission-list.js";
import type { BootstrapModal, Lifecycle } from "../core/types.js";

const TITLE_ID = "plmge-best-submission-title";
const BODY_ID = "plmge-best-submission-body";

interface Comparison {
  latestName: string;
  latestStatus: string;
  bestName: string;
  bestScore: number;
  bestBlock: HTMLElement;
}

// Panel refreshes rebuild every feature. Alert the grader once per page load.
let acknowledged = false;

function badgeTexts(block: HTMLElement) {
  return [
    ...block.querySelectorAll(`${SELECTORS.submissionStatus} .badge`),
  ].map((badge) => badge.textContent.replace(/\s+/g, " ").trim());
}

/** Reads the auto-grading percentage; manual-grading badges are not scores here. */
function autoScore(block: HTMLElement): number | null {
  for (const text of badgeTexts(block)) {
    const match = text.match(/^(?:auto-grading:\s*)?(\d+(?:\.\d+)?)%$/i);
    if (match) return Number(match[1]);
  }
  return null;
}

function compareSubmissions(): Comparison | null {
  const [latest, ...older] = readSubmissions();
  if (!latest) return null;

  const latestScore = autoScore(latest.block);
  let latestStatus = `${latestScore}%`;
  if (latestScore === null) {
    // A pending result may still be the best one. Only statuses that mean the
    // latest answer was never scored are comparable with older scores.
    const status = badgeTexts(latest.block).find((text) =>
      /^(?:auto-grading:\s*)?(?:saved, not graded|invalid, not gradable)$/i.test(
        text,
      ),
    );
    if (!status) return null;
    latestStatus = status.replace(/^auto-grading:\s*/i, "");
  }

  let best: { block: HTMLElement; number: number | null } | null = null;
  let bestScore = latestScore ?? 0;
  // Newest first, so equal scores resolve to the most recent submission.
  for (const entry of older) {
    const score = autoScore(entry.block);
    if (score !== null && score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  if (!best) return null;

  const name = (block: HTMLElement, fallback: string) =>
    block.querySelector("h2")?.textContent.replace(/\s+/g, " ").trim() ||
    fallback;
  return {
    latestName: name(latest.block, "Latest submission"),
    latestStatus,
    bestName: name(best.block, "Earlier submission"),
    bestScore,
    bestBlock: best.block,
  };
}

/** Warns when an earlier submission outscored the latest one. */
export class BestSubmissionAlert implements Lifecycle {
  private element: HTMLDivElement | null = null;
  private modal: BootstrapModal | null = null;
  private waiting = false;
  private stopFollowing: (() => void) | null = null;

  constructor(
    private isEnabled: () => boolean,
    private beforeViewBest: () => void,
  ) {}

  start() {
    this.sync();
  }

  sync() {
    if (!this.isEnabled()) return this.stop();
    if (acknowledged || this.element || this.waiting) return;
    const comparison = compareSubmissions();
    if (!comparison) return;
    // Bootstrap does not support stacked modals, such as over the native
    // grading-conflict dialog. Wait for the open one to close.
    if (document.querySelector(".modal.show")) {
      this.waiting = true;
      document.addEventListener("hidden.bs.modal", this.handleOtherHidden);
      return;
    }
    this.show(comparison);
  }

  stop() {
    this.stopWaiting();
    this.stopFollowing?.();
    const { element, modal } = this;
    this.element = null;
    this.modal = null;
    // Without the fade class, hide() finishes synchronously and restores the
    // page's scrolling before the dialog is disposed.
    modal?.hide();
    modal?.dispose();
    element?.remove();
  }

  private stopWaiting() {
    this.waiting = false;
    document.removeEventListener("hidden.bs.modal", this.handleOtherHidden);
  }

  private handleOtherHidden = () => {
    this.stopWaiting();
    this.sync();
  };

  private show(comparison: Comparison) {
    const Modal = window.bootstrap?.Modal;
    requireCondition(
      Modal,
      "Bootstrap modal support is not available on the manual-grading page.",
    );

    const element = document.createElement("div");
    element.className = "modal plmge-best-submission";
    element.tabIndex = -1;
    element.setAttribute("aria-labelledby", TITLE_ID);
    element.setAttribute("aria-describedby", BODY_ID);
    element.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title h5" id="${TITLE_ID}">Latest submission is not the best</h2>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" id="${BODY_ID}">
            <p>An earlier submission has a higher auto-grading score than the latest one.</p>
            <ul class="mb-0">
              <li data-plmge-latest></li>
              <li data-plmge-best></li>
            </ul>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Stay on latest</button>
            <button type="button" class="btn btn-primary" data-plmge-view-best>View best submission</button>
          </div>
        </div>
      </div>`;
    element.querySelector("[data-plmge-latest]")!.textContent =
      `Latest: ${comparison.latestName} (${comparison.latestStatus})`;
    element.querySelector("[data-plmge-best]")!.textContent =
      `Best: ${comparison.bestName} (${comparison.bestScore}%)`;

    let viewBest = false;
    element
      .querySelector("[data-plmge-view-best]")!
      .addEventListener("click", () => {
        viewBest = true;
        this.modal?.hide();
      });
    element.addEventListener("hidden.bs.modal", () => {
      // stop() clears this.element first; a refresh is not an acknowledgment.
      if (this.element !== element) return;
      acknowledged = true;
      this.stop();
      if (viewBest) this.viewSubmission(comparison.bestBlock);
    });

    document.body.append(element);
    this.element = element;
    this.modal = new Modal(element);
    this.modal.show();
  }

  private viewSubmission(block: HTMLElement) {
    this.beforeViewBest();
    // Older answers can sit inside PrairieLearn's collapsed list of more
    // submissions. Open that list first, then the answer itself.
    const list = block.parentElement?.closest<HTMLElement>(".collapse[id]");
    const body = block.querySelector<HTMLElement>(SELECTORS.submissionBody);
    const toggles = [list, body].map((target) =>
      target?.id
        ? document.querySelector<HTMLElement>(
            `[data-bs-toggle="collapse"][data-bs-target="#${CSS.escape(target.id)}"]`,
          )
        : null,
    );
    [list, body].forEach((target, index) => {
      if (target && !target.classList.contains("show")) toggles[index]?.click();
    });
    toggles[1]?.focus({ preventScroll: true });
    this.scrollWhenSettled(block, [list?.id, body?.id]);
  }

  /** Follows the answer while it expands and PrairieLearn loads its content. */
  private scrollWhenSettled(
    block: HTMLElement,
    [listId, bodyId]: (string | undefined)[],
  ) {
    // PrairieLearn replaces the whole submission card after fetching its
    // content, so resolve elements by ID instead of keeping references.
    const find = (id: string | undefined) =>
      id ? document.getElementById(id) : null;
    const scroll = () =>
      (
        find(bodyId)?.closest<HTMLElement>(SELECTORS.submissionBlock) ?? block
      ).scrollIntoView({ behavior: "instant", block: "start" });
    const isSettled = () =>
      [find(listId), find(bodyId)].every(
        (section) =>
          !section ||
          (section.classList.contains("show") &&
            !section.classList.contains("render-pending")),
      );
    const update = () => {
      scroll();
      if (isSettled()) this.stopFollowing?.();
    };
    const observer = new MutationObserver(update);
    // Never pull the page back once the grader starts to navigate.
    const inputs = ["wheel", "touchmove", "pointerdown", "keydown"];
    const cancel = () => this.stopFollowing?.();
    this.stopFollowing = () => {
      observer.disconnect();
      for (const type of inputs)
        document.removeEventListener(type, cancel, true);
      this.stopFollowing = null;
    };
    for (const type of inputs) document.addEventListener(type, cancel, true);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    update();
  }
}
