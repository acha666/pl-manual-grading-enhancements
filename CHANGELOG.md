# Changelog

## Unreleased

- Add **Alert when latest is not best**, on by default: a dialog appears when an earlier submission scored higher than the latest one.
- Highlight C/Arduino code in older submissions too.
- Keep grading available for rubrics that use PrairieLearn's own rubric groups. Bracketed criteria are turned off for them, with a notice.

## 3.3.7

- Space out rubric item paragraphs and separate grader notes with a dashed line.

## 3.3.6

- **Open latest answer preview** skips specified files, including `project.vlx`.

## 3.3.5

- **Open latest answer preview** scrolls to answers without files and skips previews longer than 500 lines when a shorter file is available.
- Highlight Arduino `.ino` previews.

## 3.3.4

- Remove the sticky grading panel; PrairieLearn now provides split panes.

## 3.3.3

- Fix submission time parsing in Safari and startup before the grading panel is ready.

## 3.3.2

- Support PrairieLearn's React grading panel.

## 3.3.1

- No user-facing changes.

## 3.3.0

- Disable grading while an assessment is open or the submission is less than one hour old.
- Keep other features working when an optional one fails.

## 3.2.1

- Add **Highlight C code previews**, off by default.
- Fully expand the latest answer's preview after its file loads.
- Turn on all options by default except **Open latest answer preview** and **Highlight C code previews**.
- Fix overlapping Grading and Staff information cards.

## 3.2.0

- Add a sticky, independently scrolling Grading card.
- Fix **Open latest answer preview** for answers without a number.
- Fix manually expanded criteria collapsing again.
- Color scores in selected criterion headings.

## 3.1.2

- Improve cleanup when the grading panel refreshes.

## 3.1.1

- Fix score colors in grouped criterion headings.

## 3.1.0

- Add options to open the latest answer's preview and to color rubric scores.

## 3.0.0

- Rebuild the element in TypeScript and provide an installable ZIP for each release.

## 2.0.1

- No user-facing changes.

## 2.0.0

- Rename the element and its settings storage key.
- Let features run independently, so one failure does not stop the others.
- Support pages with grading-conflict dialogs, and stay inactive during AI grading.

## 1.1.0

- Add **Append grader name to feedback**, on by default.

## 1.0.0

- Add required, mutually exclusive rubric criteria.
- Add independent panel scrolling.
- Add collapsing of completed criteria with remapped digit shortcuts.
- Show an error when the page is not supported.
