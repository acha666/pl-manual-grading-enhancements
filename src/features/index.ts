import { isGradeSubmission } from "../core/submission.js";
import { readSettings } from "../core/settings.js";
import {
  buildAttributionContract,
  buildViewContract,
} from "../core/feature-contracts.js";
import type { Contract } from "../core/contract.js";
import { FeatureRuntime } from "../core/runtime.js";
import type { SettingName } from "../core/settings.js";
import { RubricGroups } from "./rubric-groups.js";
import { NativeGroupsNotice } from "./native-groups-notice.js";
import { ShortcutManager } from "./shortcuts.js";
import { FeedbackAttribution } from "./attribution.js";
import { ViewOptions } from "./view-options.js";
import { LatestAnswerPreview } from "./latest-answer-preview.js";
import { BestSubmissionAlert } from "./best-submission-alert.js";
import { ScoreColors } from "./score-colors.js";
import { CodePreview } from "./code-preview.js";

import { GradingAvailability } from "./grading-availability.js";

type Report = (name: string, error: unknown, critical: boolean) => void;

/** Composes independent features and owns only their cross-feature wiring. */
export function startFeatures(contract: Contract, report: Report) {
  const settings = readSettings();
  const runtime = new FeatureRuntime(report);
  let shortcuts: ShortcutManager | null = null;
  let attribution: FeedbackAttribution | null = null;
  let latestAnswerPreview: LatestAnswerPreview | null = null;
  let bestSubmissionAlert: BestSubmissionAlert | null = null;
  let scoreColors: ScoreColors | null = null;
  let codePreview: CodePreview | null = null;

  const appendAttribution = () => {
    if (settings.appendGraderName)
      runtime.run(attribution, (feature) => feature.append());
  };

  runtime.mount(
    "Grading availability",
    () => new GradingAvailability(contract),
    true,
  );

  const rubric = runtime.mount(
    "Grouped rubric",
    () =>
      new RubricGroups(
        contract,
        settings,
        () => {
          runtime.run(shortcuts, (feature) => feature.sync());
          runtime.run(scoreColors, (feature) => feature.sync());
        },
        appendAttribution,
      ),
    true,
  );

  runtime.mount(
    "Native rubric groups notice",
    () => new NativeGroupsNotice(contract),
  );

  if (rubric) {
    shortcuts = runtime.mount(
      "Rubric shortcuts",
      () =>
        new ShortcutManager(
          contract,
          () => rubric.visibleItems(),
          () => settings.collapseCompleted,
        ),
    );
  }

  attribution = runtime.mount("Grader attribution", () => {
    const { feedback, graderName } = buildAttributionContract(contract);
    return new FeedbackAttribution(
      feedback,
      graderName,
      contract.form,
      rubric ? null : handleUngroupedSubmit,
    );
  });

  runtime.mount(
    "View options",
    () =>
      new ViewOptions(
        buildViewContract(contract),
        settings,
        handleSettingChanged,
        new Set<SettingName>(attribution ? [] : ["appendGraderName"]),
        (error) => report("View options", error, false),
      ),
  );
  latestAnswerPreview = runtime.mount(
    "Latest answer preview",
    () => new LatestAnswerPreview(() => settings.latestAnswerPreview),
  );
  bestSubmissionAlert = runtime.mount(
    "Best submission alert",
    () =>
      new BestSubmissionAlert(
        () => settings.bestSubmissionAlert,
        // A slow latest-answer preview must not scroll away from the best one.
        () =>
          runtime.run(latestAnswerPreview, (feature) => feature.stopWatching()),
      ),
  );
  codePreview = runtime.mount(
    "C code previews",
    () =>
      new CodePreview(
        () => settings.codePreview,
        (error) => report("C code previews", error, false),
      ),
  );
  scoreColors = runtime.mount(
    "Score colors",
    () => new ScoreColors(() => settings.scoreColors),
  );

  function handleUngroupedSubmit(event: SubmitEvent) {
    if (isGradeSubmission(event)) appendAttribution();
  }

  function handleSettingChanged(name: SettingName) {
    if (name === "collapseCompleted")
      rubric?.setCollapseEnabled(settings.collapseCompleted);
    if (name === "latestAnswerPreview")
      runtime.run(latestAnswerPreview, (feature) => feature.sync());
    if (name === "bestSubmissionAlert")
      runtime.run(bestSubmissionAlert, (feature) => feature.sync());
    if (name === "scoreColors")
      runtime.run(scoreColors, (feature) => feature.sync());
    if (name === "codePreview")
      runtime.run(codePreview, (feature) => feature.sync());
  }

  return runtime;
}
