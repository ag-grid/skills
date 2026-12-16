import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, resolve } from "node:path";
import type { TestDefinition } from "./types.ts";

// This file is tests/harness/; repo root is two levels up.
export const REPO = resolve(import.meta.dirname, "../..");

/**
 * Build a case's workspace in `workDir`, replacing anything already there, and return the
 * directory the agent runs in. Shared by the harness and by `manual.ts`.
 *
 * `linkSkills` symlinks the skills instead of copying them, so edits to the skill in this repo
 * are live in the workspace (for manual testing; the harness copies, so a run is a snapshot).
 */
export function prepareWorkspace(
  def: TestDefinition,
  caseDir: string,
  workDir: string,
  { linkSkills = false }: { linkSkills?: boolean } = {},
): string {
  rmSync(workDir, { recursive: true, force: true });
  mkdirSync(workDir, { recursive: true });

  // If the case ships a fixture/ folder (a sample workspace), copy it to old/ and new/.
  // Omit it for cases that don't exercise a diff (e.g. pure interaction tests).
  const fixtureDir = join(caseDir, "fixture");
  const hasFixture = existsSync(fixtureDir);
  if (hasFixture) {
    for (const sub of ["old", "new"]) {
      cpSync(fixtureDir, join(workDir, sub), { recursive: true });
    }
  }

  // Run in the project dir (new/) whenever the case ships a fixture; otherwise the work dir.
  const cwd = hasFixture ? join(workDir, "new") : workDir;
  mkdirSync(cwd, { recursive: true });

  // Install skills into project-scoped .claude/skills (under cwd) so Claude Code discovers them.
  // A case that tests a real skill gets every skill in this repo's skills/ folder, as a user who
  // runs `npx skills add ag-grid/skills` would, each installed as .claude/skills/<dir name>. An
  // embedded case mirrors .claude/skills in its own skills/ folder, whose contents
  // (skills/<name>/SKILL.md) are copied in directly.
  const skillsDest = join(cwd, ".claude/skills");
  mkdirSync(skillsDest, { recursive: true });
  const install = (src: string, dest: string) =>
    linkSkills ? symlinkSync(src, dest, "dir") : cpSync(src, dest, { recursive: true });
  if (def.skill) {
    const repoSkills = join(REPO, "skills");
    for (const name of readdirSync(repoSkills))
      if (existsSync(join(repoSkills, name, "SKILL.md"))) install(join(repoSkills, name), join(skillsDest, name));
  } else {
    const embedded = join(caseDir, "skills");
    for (const name of readdirSync(embedded)) install(join(embedded, name), join(skillsDest, name));
  }

  // Real-skill cases run in a git repo so the skill's per-step commits work. Ignore .claude and
  // node_modules so they pollute neither the skill's commits nor the old/new diff.
  if (hasFixture) {
    // Write the same .gitignore into old/ and new/ so it is diff-neutral; git only inits new/.
    const gitignore = "node_modules\n.claude/\n";
    writeFileSync(join(workDir, "old", ".gitignore"), gitignore);
    writeFileSync(join(cwd, ".gitignore"), gitignore);
    execSync(
      "git init -q && git add -A && " +
        "git -c user.email=harness@test -c user.name=harness commit -q -m baseline",
      { cwd, stdio: "pipe" },
    );
  }

  return cwd;
}
