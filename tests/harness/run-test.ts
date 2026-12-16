import { join } from "node:path";
import { runAgentSession } from "./driver.ts";
import { prepareWorkspace, REPO } from "./workspace.ts";
import { runAssertion } from "./assertions.ts";
import { JsonlLog } from "./log.ts";
import type { Reporter } from "./report.ts";
import type { Assertion, FailureKind, RunResult, TestDefinition } from "./types.ts";

// Fragile mode: a test-only prompt prefix (not part of the shipped skill) that
// makes the agent fail fast and loud on skill-level confusion, so wording gaps
// surface instead of being guessed past. Detected via the FRAGILE-ABORT
// sentinel, which forces a fail.
const FRAGILE_PREAMBLE = `FRAGILE MODE (automated test). Follow the skill's instructions exactly. If at any point it is not exactly clear what to do - for example an instruction is ambiguous, or you are given contradictory information or a reference to something that does not exist, or you would otherwise have to GUESS or improvise to continue — do not guess and do not work around it. Stop immediately, output one line "FRAGILE-ABORT: <one sentence on exactly what confused or blocked you, quoting the skill instruction>", and end your turn.
This does NOT apply to: (a) asking the user the questions the skill tells you to ask — do those normally; (b) handling breaking changes/migrations the skill is designed for — that is expected work; (c) a documented decision to refuse or stop (e.g. an unsupported version range) — that is a correct outcome, report it normally, not as a FRAGILE-ABORT.`;

export async function runTest(
  def: TestDefinition,
  caseDir: string,
  reporter: Reporter,
): Promise<RunResult> {
  const workDir = join(REPO, "tests/work", def.name);
  const cwd = prepareWorkspace(def, caseDir, workDir);

  const logPath = join(REPO, "tests/results", `${def.name}.jsonl`);
  const log = new JsonlLog(logPath);
  log.write({
    event: "start",
    name: def.name,
    skill: def.skill,
    prompt: def.prompt,
  });

  // Fragile mode (prompt-injected; not part of the shipped skill). Default on for real-skill
  // cases (those with a `skill`), off for harness cases — override per-test with `fragile`.
  const fragile = def.fragile ?? Boolean(def.skill);
  const prompt = fragile ? `${FRAGILE_PREAMBLE}\n\n${def.prompt}` : def.prompt;

  const interaction = await runAgentSession({
    prompt,
    cwd,
    model: def.model,
    answers: def.answers,
    log,
    reporter,
  });
  log.write({
    event: "interaction",
    answersSent: interaction.answersSent,
    noMatch: interaction.noMatch,
    timedOut: interaction.timedOut,
    exitCode: interaction.exitCode,
  });

  const assertionResults = (def.assertions ?? []).map((a) => {
    const r = runAssertion(a, { workDir, interaction });
    log.write({ event: "assertion", ...r });
    return r;
  });

  // A FRAGILE-ABORT means the agent hit skill-level confusion; surface the reason.
  const fragileAbort =
    interaction.transcript.match(/FRAGILE-ABORT:[^\n]*/)?.[0] ?? null;
  if (fragileAbort) reporter.sim(fragileAbort, true);

  // Collect every distinct reason the run failed. Each Assertion type maps to one kind.
  // Duplicates collapse (we assert on kinds, not counts), so a run that fails two check-diffs
  // still reads as a single `diff_mismatch`.
  const ASSERTION_KIND: Record<Assertion["type"], FailureKind> = {
    command: "command",
    "check-diff": "diff_mismatch",
    transcript: "transcript_missing",
  };
  const failures: FailureKind[] = [];
  if (fragileAbort) failures.push("fragile_abort");
  if (interaction.unanswered.length > 0) failures.push("unanswered");
  if (interaction.noMatch) failures.push("asked_unmapped_question");
  if (interaction.timedOut) failures.push("timeout");
  (def.assertions ?? []).forEach((a, i) => {
    if (!assertionResults[i].passed) failures.push(ASSERTION_KIND[a.type]);
  });
  const kinds = [...new Set(failures)];

  // Strict expectFail: with it unset, the run must be a clean pass (no failures at all). With it
  // set, the run must fail for EXACTLY that one reason — any other distinct reason fails the test.
  const passed = def.expectFail
    ? kinds.length === 1 && kinds[0] === def.expectFail
    : kinds.length === 0;

  const result: RunResult = {
    name: def.name,
    passed,
    expectFail: def.expectFail,
    failures: kinds,
    assertionResults,
    interaction: {
      answersSent: interaction.answersSent,
      noMatch: interaction.noMatch,
      unanswered: interaction.unanswered,
      timedOut: interaction.timedOut,
      exitCode: interaction.exitCode,
      finalText: interaction.finalText,
    },
    logPath,
  };
  log.write({ event: "result", passed, expectFail: def.expectFail, failures: kinds, fragileAbort });
  return result;
}
