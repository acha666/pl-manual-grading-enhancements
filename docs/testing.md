# Deployment tests

For fast local checks, see the [development guide](development.md#verification).

## Run the suite

Use Node.js 20+, npm 9+, a running Docker daemon, and Playwright browsers with their system
libraries. The runner and browser must be able to reach Docker’s published
localhost ports; PrairieLearn and its services run in the official container.

```sh
npm ci
npx playwright install chromium firefox webkit --with-deps
npm run test:e2e
PLMGE_BROWSER=firefox npm run test:e2e
PLMGE_BROWSER=webkit npm run test:e2e
```

The runner uses the image pinned in `tests/e2e/upstream-image.txt`, creates a
disposable container, and copies the test course and current element build into
`/course`. It restores the saved database before starting PrairieLearn and exposes
port 3000 through a random localhost-only port. No host course directory or Docker
socket is mounted in the application container.

`PLMGE_BROWSER` defaults to `chromium`. Each run restores its own database.
CI tests Chromium, Firefox, and WebKit against the pinned and latest-upstream
images. Linux WebKit testing does not replace macOS/iOS Safari testing.

The suite covers staff-only activation, rubric grouping and required selections,
panel refreshes, settings, attribution, and persisted grading. It also changes the
disposable database to exercise open-instance and recent-submission guards, native
Next navigation, and grading after the waiting period. The committed snapshot stays
unchanged. The suite also checks that the options menu is fully visible and the
enhancements survive native rubric updates. Shared locators and menu actions live
in `tests/e2e/manual-grading-page.ts`.

Both views use the development-mode Dev User; production authentication is outside
the suite's scope. Failed writes are not automatically retried.

## Saved grading state

`tests/e2e/state/database.dump` contains the synced course, uploaded `fib.py`, an
ungraded submission, and a four-item rubric. Normal tests restore this state;
course creation, uploads, and rubric setup belong to
`tests/state/refresh.setup.ts`.

The accompanying `manifest.json` records the source image, course hash, dump
checksum, and IDs. Course or dump mismatches fail the run. When testing a different
image, PrairieLearn's startup script migrates the restored database. Restore or
migration failures stop the run and retain deployment logs.

To regenerate the fixture:

```sh
npm run fixtures:upstream
```

This command starts an empty deployment, prepares the course and submission, and
replaces `database.dump` and `manifest.json` after preparation succeeds. Commit
both files together and run `npm run test:e2e` to validate them. Set
`PRAIRIELEARN_IMAGE` to prepare state with a different image. Normal E2E runs do not
modify the committed snapshot.

## Upstream compatibility

PRs, branch pushes, and releases test the pinned image. The weekly and manual
compatibility workflow tests `latest` with the same saved state. To reproduce it:

```sh
PRAIRIELEARN_IMAGE=prairielearn/prairielearn:latest npm run test:upstream:e2e
```

Both E2E commands default to `tests/e2e/upstream-image.txt`;
`PRAIRIELEARN_IMAGE` overrides the pin. To upgrade it, test the target image against
the saved state, then copy the tested repository digest from
`test-results/deployment/image.json` into `tests/e2e/upstream-image.txt`.

The current pin is `sha256:d758a56c2020fd78746d2508b3ec0d75feae8707c6a0ffcc7cde06fa4f151f50`,
the official `us-prod-live` image checked on 2026-12-22. It includes the React grading panel,
native split panes ([#15927](https://github.com/PrairieLearn/PrairieLearn/pull/15927)),
and dropdown clipping fixes ([#15931](https://github.com/PrairieLearn/PrairieLearn/pull/15931)).
The saved database remains unchanged and is migrated by that image.

For a local capture with the React panel, build the element and replay it offline:

```sh
npm run build
node tests/browser/har-manual-grading.cjs capture.har
```

Run these checks in the devcontainer or an equivalent Docker test environment.
The replay serves captured upstream scripts and local element assets, blocks all
uncaptured requests and writes, and exercises delayed hydration, exclusive
selection, percentage display, rubric row removal, shortcuts, and feedback state.
Keep HAR files private; they can contain credentials and student data. This replay
does not replace the deployment test's persisted-grade checks.
`tests/browser/har-answer-preview.cjs` replays captures with **Open latest answer
preview** enabled. It serves synthetic file bodies, making the first of several
files too long, and injects the element when the captured question lacks it.
Both HAR replay scripts in `tests/browser/` accept `PLMGE_BROWSER`.

## Diagnostics and cleanup

| Location                                      | Contents                                         |
| --------------------------------------------- | ------------------------------------------------ |
| `test-results/deployment/`                    | Image identity, container state, and server logs |
| `test-results/deployment/restored-state.json` | Snapshot source and target images                |
| `test-results/browser/`                       | Browser failure traces, screenshots, and videos  |

Open the browser report with `npx playwright show-report`.

The runner removes its container and volumes on success, failure, or handled
interruption. After a forced process kill, remove any leftover `plmge-e2e-`
container with `docker rm -fv <name>`.
