# Changelog

## Unreleased

- Add **Alert when latest is not best**: a dialog tells the grader when an earlier submission has a higher auto-grading score than the latest one, with a button to open it. Enabled by default.
- **Highlight C/Arduino code previews** now also highlights older submissions, which PrairieLearn loads when they are expanded.
- Rubrics that use PrairieLearn's own rubric groups no longer disable grading. Bracketed criteria are turned off for them, with a notice; other enhancements keep working.

## 3.3.7

- Rubric item text is easier to read: paragraphs are spaced, and a dashed line separates grader notes from the explanation.

## 3.3.6

- **Open latest answer preview** skips specified files, including `project.vlx`, when choosing which preview to open.

## 3.3.5

- **Open latest answer preview** now scrolls to answers without file uploads.
- Skip text previews longer than 500 lines when expanding and scrolling; multi-file answers fall back to the next readable file.
- Highlight Arduino `.ino` previews; the option is now **Highlight C/Arduino code previews**.

## 3.3.4

- Remove the custom sticky grading panel now that PrairieLearn provides native split panes; update grading-page checks for the current layout and dropdown behavior.
- Update the pinned PrairieLearn deployment image and align the testing guide and fixtures with its native markup.

## 3.3.3

- Fix WebKit timestamp parsing and premature initialization during React hydration.
- Test Chromium, Firefox, and WebKit against pinned and latest PrairieLearn deployments.
- Simplify browser configuration, DOM checks, preview cleanup, and score matching.

## 3.3.2

- Support PrairieLearn’s React manual-grading panel: read displayed rubric scores, synchronize selections and feedback through native events, and handle in-place rubric updates.
- Keep rubric rows under their native parents, restore original text nodes when removing score colors, update summaries without resetting expanded criteria, and intercept the current digit shortcuts before upstream handlers.
- Remove obsolete rubric data-attribute and feedback-class assumptions; pin deployment tests to PrairieLearn `cd725c3358721719726eb1eef1d17f08d064c5c9` and add offline React HAR regressions.

## 3.3.1

- Stabilized the Docker rubric-refresh test by waiting for Bootstrap expansion to finish and verifying the native save response before checking panel replacement. Added coverage with a slower expansion animation.

## 3.3.0

- Disable grade submission for open assessment instances and submissions less than one hour old; guide graders to PrairieLearn’s native Next button on load, and block implicit and conflict-form saves too.
- Centralized cross-feature failure handling and cleanup so failed optional actions do not interrupt other grading features or trigger repeated cleanup.
- Simplified the README around installation and grading options, and moved packaging and release instructions into the development guide.
- Reorganized development and deployment testing guidance, reduced repeated detail, and clarified English wording across the documentation.

## 3.2.1

- Added **Highlight C code previews**, disabled by default, with bundled C syntax highlighting and line numbers in submitted-file previews.
- Fully expand the latest answer's code preview after its file finishes loading.
- Keep Grading and Staff information together in the sticky, scrolling column so the cards do not overlap.
- Enabled all manual-grading options by default except **Open latest answer preview** and **Highlight C code previews**.

## 3.2.0

- Desktop grading supports a sticky, independently scrolling Grading card sized to the main content viewport. Rubric settings and student answers remain in the normal page flow.
- Fixed the sticky Grading card stacking order so it remains visible above response cards while scrolling.
- Fixed **Open latest answer preview** on current PrairieLearn pages by expanding the newest answer and its file preview when the answer heading has no number.
- Fixed **Collapse completed criteria** from re-collapsing a criterion after it was manually expanded.
- Fixed **Color rubric scores** so score fractions in selected criterion headings are colored too.

## 3.1.2

- Refactored manual-grading features into independently validated modules with isolated optional-feature failures and safer panel refresh cleanup.
- Expanded browser, settings, rubric, layout, shortcut, attribution, and answer-preview test coverage.
- Split development and deployment testing guidance into dedicated documents and included them in release packages.

## 3.1.1

- Fixed score coloring for the selected score shown in grouped criterion headings.

## 3.1.0

- Added an option to open and scroll to the newest submitted answer's file preview on manual-grading pages.
- Added an option to color rubric score fractions according to the credit awarded.

## 3.0.0

- Rebuilt the browser integration in TypeScript and bundled it into production JavaScript and CSS assets.
- Added a release packaging workflow that produces an installable course-element ZIP from a version tag.
- Added modular feature lifecycle management with isolated optional-feature failures and cleanup on reinitialization.
- Added Docker-based PrairieLearn deployment tests using a reproducible PostgreSQL grading fixture.
- Expanded browser coverage for panel refreshes, conflict-modal forms, settings, attribution, and persisted grading behavior.
- Updated the documentation and CI workflows for local verification, pinned deployment testing, and latest-upstream compatibility checks.

## 2.0.1

- Fixed the upstream compatibility workflow to use the published `setup-uv` v10.0.1 action reference.

## 2.0.0

- Repositioned the element as a PrairieLearn manual-grading enhancement bundle.
- Kept grouped rubric behavior enabled by default as the core feature.
- Split grouped rubric behavior into its own module and made view options, shortcuts, and attribution independently startable.
- Scoped the grading form contract to the main grading panel, including pages with conflict-modal forms.
- Added feature-level validation and failure isolation so optional modules do not stop one another.
- Standardized on the new element name and storage key so the package has one canonical integration path.
- Skip activation during PrairieLearn AI grading renders.
- Removed deployment-only HAR and manual test artifacts from the release tree.

## 1.1.0

- Split the browser integration into configuration, DOM contract, shortcut, attribution, view-option, and main modules.
- Added concise comments around DOM-preserving prefix removal, PrairieLearn shortcut interception, and terminal attribution replacement.
- Added the **Append grader name to feedback** option, enabled by default.
- Added authenticated grader-name and feedback-field checks to the fail-early DOM contract.
- Expanded deployment tests for attribution and persisted settings.

## 1.0.0

- Added grouped, mutually exclusive, required rubric criteria.
- Added independent panel scrolling.
- Added completed-criterion collapsing with safe numeric shortcut remapping.
- Added fail-early DOM validation and visible failure handling.
