export const VERSION = __VERSION__;
export const DIGIT_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
export const GROUP_PATTERN = /^(\s*\[([^\]\r\n]+)\]\s*)/;
// Text previews longer than this are not expanded or preferred as the latest answer.
export const LONG_PREVIEW_LINES = 500;
// Files the latest answer preview never opens, such as a Velxio workspace's
// project.vlx snapshot.
export const SKIPPED_PREVIEW_FILES = ["project.vlx"];

export const SELECTORS = Object.freeze({
  marker: "span[data-pl-manual-grading-enhancements][hidden]",
  form: 'form[name="manual-grading-form"]',
  gradingPanel: ".js-main-grading-panel",
  gradingIsland:
    '.js-hydrated-component[data-component="InstanceQuestionGradingPanel"]',
  rubricItem: "input.js-selectable-rubric-item",
  rubricLabel: "label.js-selectable-rubric-item-label",
  nativeRubricGroup: '[data-testid="rubric-group"]',
  score: '[data-testid="rubric-item-points"]',
  description: '[data-testid="rubric-item-description"]',
  feedback: 'textarea[name="submission_note"]',
  gradeAction:
    'button[type="submit"][name="__action"][value^="add_manual_grade"]',
  graderMenu: '#username-nav[data-view-type="instructor"] #navbarDropdown',
  assessmentAlert: '#content .alert[role="alert"]',
  nextAction:
    'button[type="submit"][name="__action"][value="next_instance_question"]',
  questionContainer: ".question-container",
  submissionBlock: '[data-testid="submission-block"]',
  submissionBody: ".js-submission-body",
  submissionStatus: '[data-testid="submission-status"]',
  filePreviewItem: ".js-file-preview-item",
  filePreviewCode: ".file-preview-container > pre > code",
});
