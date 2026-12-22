import { SELECTORS } from "./config.js";

export interface SubmissionEntry {
  block: HTMLElement;
  number: number | null;
}

function answerNumber(block: HTMLElement) {
  const match = block
    .querySelector("h2")
    ?.textContent?.match(/submitted answer\s+(\d+)/i);
  if (match) return Number(match[1]);

  const submissionId = block.querySelector<HTMLElement>(
    SELECTORS.submissionBody,
  )?.dataset.submissionId;
  const id = submissionId ?? block.id.match(/submission-(\d+)/)?.[1];
  return id ? Number(id) : null;
}

/** Lists rendered submissions, newest first. */
export function readSubmissions(): SubmissionEntry[] {
  const entries = [
    ...document.querySelectorAll<HTMLElement>(SELECTORS.submissionBlock),
  ].map((block) => ({ block, number: answerNumber(block) }));
  const numbered = entries
    .filter(({ number }) => number !== null)
    .sort((a, b) => (b.number as number) - (a.number as number));
  // Some PrairieLearn pages omit the answer number from the heading. The
  // submission id is a useful fallback; when it is unavailable, the last block
  // is newest in the rendered list.
  return numbered.length ? numbered : entries.reverse();
}
