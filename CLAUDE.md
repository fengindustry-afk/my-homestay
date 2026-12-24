# CLAUDE.md

Working rules for this repo. Apply them to every change, including loop rounds.

Sources: Karpathy guidelines (multica-ai/andrej-karpathy-skills), mattpocock/skills (`tdd`, `diagnosing-bugs`), pstack (Cursor plugin, `/pstack:poteto-mode`), and garrytan/gstack (`ETHOS.md`, applied as principles only; gstack is not installed here).

## Builder ethos (gstack ETHOS)
- **Complete the requirement, minimal code.** Cover every real behaviour and its tests. Choose the option that covers the whole requirement; when two cover it, choose the smaller diff.
- **Search before building.** Check for a built-in, an existing helper in this repo, or a standard package before writing new code.
- **User sovereignty.** Models recommend; the user decides. When a change alters the stated direction, present the recommendation and ask. Never act on it silently.
- **Honest work.** A gate is never weakened to pass: no deleted or skipped tests, no widened timeouts, no `--no-verify`, no regenerated golden output over buggy results. Report "done, unverified" separately from "done".
- **No self-certification.** A subagent's "tests pass" is re-run by the parent before it is reported.
- **Attack the premise.** After two failed fixes that share one assumption, write the assumption down as a falsifiable sentence and test it before a third fix.
- **Explain the number.** Every reported number gives the command, the sample, the limiter, and the variation. A gap smaller than the variation is "no measurable change".
- **Fewer moving parts.** Subtract before adding. Delete dead paths and single-use wrappers first. Never drop real requirements to get there.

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
- Do not edit a failing test to make it pass. If a check is wrong, say so and ask.

## End-of-loop review (Opus 5.5)
- When a loop stops, run one read-only review with Opus 5.5 (Agent, `model: "opus"`) over the loop's commits (`git diff <start>..HEAD`).
- The reviewer re-runs the checks itself and checks each change against the rules above. It does not edit files.
- Present its findings to the user with the verified outcome. Do not auto-apply them (user sovereignty).
