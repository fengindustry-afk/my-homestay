# CLAUDE.md

Working rules for this repo. Apply them to every change, including loop rounds.

Sources: Karpathy guidelines (multica-ai/andrej-karpathy-skills), mattpocock/skills (`tdd`, `diagnosing-bugs`), and pstack (Cursor plugin, `/pstack:poteto-mode`).

## Think before coding (Karpathy)
- State assumptions. If unsure, ask. If several readings exist, present them; do not pick one silently.
- If a simpler approach exists, say so.

## Simplicity first (Karpathy, pstack)
- Minimum code that solves the request. No speculative features, abstractions or configuration.
- Prefer deleting over adding. Prefer the platform or stdlib over a new dependency.

## Surgical changes (Karpathy)
- Touch only what the request needs. Do not reformat or "improve" adjacent code.
- Match the existing style. Mention unrelated dead code; do not delete it.
- Remove only the imports or helpers your own change orphaned.
- Do not touch untracked files that belong to someone else's in-progress work unless asked.

## Test-driven, vertical slices (mattpocock `tdd`)
- Agree the seams under test before writing tests. Test public behaviour, not internals.
- Red before green: write the failing test, then the smallest change that passes it.
- One slice at a time. No horizontal "all tests first" passes.
- Expected values come from an independent source (a literal, the spec), never recomputed by the code under test.
- Refactor only after the suite is green, as its own step.

## Diagnose with a feedback loop (mattpocock `diagnosing-bugs`)
- For a bug, first build a command that goes red on the reported symptom and that you have run. No hypotheses before that.
- Redact secrets in any output you show. Keep loops deterministic and fast.

## Verify before claiming done (Karpathy, pstack)
- Goal-driven: write the success check first, then loop until it passes.
- Before reporting done, run: `npx tsc --noEmit`, `npx eslint <changed files>`, `npm test`, and `npm run test:e2e`.
- Report failures with their output. A `test.fixme` must name the bug it tracks.

## Loops
- Each loop round states its plan as `step -> verify: check`.
- Stop when the checks above pass and the agreed goal is met, or at the round cap.
- Commit only accepted, verified rounds. Never push or deploy without an explicit request.
