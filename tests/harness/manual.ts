/**
 * Set up a harness case's workspace for testing by hand, then print how to run it.
 *
 *   node tests/harness/manual.ts <case-dir> [--copy] [--launch]
 *
 * The workspace goes outside this repo (under the OS temp dir), so the agent does not pick up
 * this repo's CLAUDE.md or .claude config. Skills are symlinked, so edits to them in this repo
 * apply to the next session without re-running this; pass --copy to snapshot them instead.
 * --launch starts `claude` in the workspace with the case's prompt.
 *
 * Unlike a harness run, no FRAGILE MODE preamble is added: you play the user, answer the
 * skill's questions yourself and judge the result.
 */
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { prepareWorkspace } from "./workspace.ts";
import type { TestDefinition } from "./types.ts";

const args = process.argv.slice(2);
const caseArg = args.find((a) => !a.startsWith("-"));
if (!caseArg) {
  console.error("Usage: node tests/harness/manual.ts <case-dir> [--copy] [--launch]");
  process.exit(2);
}

const caseDir = resolve(process.cwd(), caseArg);
const def = (await import(join(caseDir, "test.ts"))).default as TestDefinition;
const workDir = join(tmpdir(), "ag-skills-manual", basename(caseDir));
const cwd = prepareWorkspace(def, caseDir, workDir, { linkSkills: !args.includes("--copy") });

const lines = [`Workspace: ${cwd}`];
if (cwd !== workDir) lines.push(`Original:  ${join(workDir, "old")}  (or: git diff baseline)`);
lines.push("", "Prompt:", `  ${def.prompt}`);
if (def.answers?.length) {
  lines.push("", "Answers the harness would give:");
  for (const a of def.answers) lines.push(`  - when ${a.when}: ${a.reply}`);
}
if (def.assertions?.length) {
  lines.push("", "Assertions to check afterwards:");
  for (const a of def.assertions) lines.push(`  - ${JSON.stringify(a)}`);
}
console.log(lines.join("\n"));

if (args.includes("--launch")) {
  spawnSync("claude", [def.prompt], { cwd, stdio: "inherit" });
} else {
  console.log(`\nTo start: cd ${JSON.stringify(cwd)} && claude`);
}
