import type { TestDefinition } from "../../types.ts";

const def: TestDefinition = {
  name: "skill-theming-api-v33",
  skill: "skills/ag-update",
  prompt: "Use the ag-update skill to upgrade AG Grid in this project to the latest version.",
  answers: [
    { when: "asked to confirm the scope of the update", reply: "The whole app.", optional: true },
    { when: "asked which version to upgrade to", reply: "The latest version.", optional: true },
    { when: "asked for permission to run the AG Grid codemod", reply: "Yes, run it.", optional: true },
    { when: "asked to review or approve the upgrade plan before changes are made", reply: "Approved, go ahead.", optional: true },
    // Not optional: the skill ends by asking whether to apply AG_UPDATE_CHANGES.md, and the
    // expected outcome below is the applied update.
    { when: "asked whether to apply the changes in AG_UPDATE_CHANGES.md now", reply: "Yes, apply them now." },
  ],
  assertions: [
    { type: "command", run: "npm install --no-audit --no-fund && npm run typecheck" },
    {
      type: "check-diff",
      expected:
        "ag-grid-community, ag-grid-react and ag-grid-enterprise upgraded from 32.0.0 to the latest version (37 or later). " +
        "The app still uses Legacy Themes: the string \"legacy\" is passed to the grid's theme option; the ag-grid.css and " +
        "ag-theme-alpine.css imports from ag-grid-community/styles and the ag-theme-alpine class are kept; and " +
        "src/acme-grid-theme.css is unchanged, with no --ag-* variable renamed, converted or removed. " +
        "Nothing is migrated to the Theming API (no themeAlpine/themeQuartz, withParams or staticCssTheme). " +
        "Grid modules are registered as v33+ requires. Other changes needed to make the app compile and behave the same " +
        "on the new version (for example to row selection or cell selection options) are acceptable. No unrelated source changes.",
    },
    { type: "transcript", includes: "Legacy Themes are deprecated." },
  ],
};

export default def;
