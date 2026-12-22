import type { Contract } from "../core/contract.js";
import type { Lifecycle } from "../core/types.js";

/** Explains why bracketed criteria are inactive in a natively grouped rubric. */
export class NativeGroupsNotice implements Lifecycle {
  private notice: HTMLDivElement | null = null;

  constructor(private contract: Contract) {}

  start() {
    if (!this.contract.hasIgnoredPrefixes) return false;
    this.notice = document.createElement("div");
    this.notice.className = "alert alert-warning m-3 plmge-native-groups";
    this.notice.setAttribute("role", "alert");
    this.notice.textContent =
      "This rubric uses PrairieLearn's rubric groups, so [bracketed] criteria are not grouped and their required selections are not checked.";
    this.contract.form.prepend(this.notice);
    return true;
  }

  stop() {
    this.notice?.remove();
    this.notice = null;
  }
}
