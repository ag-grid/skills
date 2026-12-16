# AG Studio Documentation Index

This is a list of documentation page slugs in backticks, e.g. `theming`.

Where the content of the page is not obvious from the slug, additional context appears before the slug.

1. Choose the pages likely to contain the information you required by looking at the slugs and context words below
2. Determine the correct framework: javascript, react, angular or vue
3. Determine the appropriate version as full semver e.g. 2.0.0
4. Build a docs URL from a slug: `https://www.ag-grid.com/studio/archive/{major.minor.patch}/{framework}/{slug}/`

The website has bot protection. To avoid it: always use your built-in web fetch tool, not e.g. curl or node scripts; if a JS challenge is served, allow it to complete and you will then be able to access the docs page; if you get a 403 response, look at the response content for potential workarounds, e.g. appending `.md` to the URL for individual docs content pages.

If a page 404s, the slug is not wrong — this list covers the latest version, and the feature it names most likely did not exist in the version you are building the URL for. Check the same slug on the current docs (drop `/archive/{version}` from the URL) to see what the feature is and which version introduced it, then work with the APIs the project's version actually has.

---

- `overview`
- `quick-start`
- Building a Dashboard `tutorial`
- `migration`
- `enterprise-licence`
- `installation`
- Installing a Licence Key `licence-install`
- `react-best-practices` (react only)
- `compatibility`
- `security`
- `accessibility`
- `supported-browsers`
- AI Skills `skills`
- Data Overview `data`
- `data-model`
- `semantic-model`
- `loading-data`
- `sharing-caching-data`
- `live-data`
- Agent Framework Overview `ai`
- Agent Quick Start `ai-quickstart`
- Overview `ai-harness`
- `ai-builtin-harness`
- Harness `ai-direct-llm-runner`
- Harness `ai-client-tool-runner`
- Harness `ai-custom-runner`
- `ai-custom-harness`
- Agent Overview `ai-agents`
- `ai-builtin-agents`
- Agent Configuration `ai-custom-agents`
- Agents: Agent Context `ai-context`
- Overview `ai-tools`
- `ai-tools-builtin`
- `ai-custom-tools`
- `ai-tools-external`
- Overview `ai-chat-ui`
- Chat UI: Panel Features `ai-chat-features`
- Chat UI `ai-tool-components`
- `ai-webmcp`
- `data-types`
- `formatting`
- `expressions`
- `calendars`
- Editable Fields `creating-editing-fields`
- Custom Engine `server-side-data`
- Implementing Queries `server-side-data-implementation`
- Widgets Overview `widget-overview`
- Configuring Widgets `widget-configuration`
- `drill-through`
- `drill-down`
- `custom-widgets`
- Form Configuration `custom-widgets-form`
- `modes-layout`
- `standalone-layout`
- `responsive-layout`
- `panels`
- `context-menu`
- `popups`
- `localisation`
- `theming`
- `theme-builder`
- `static-css-theme`
- `figma-design-system`
- `state`
- `undo-redo`
- `exporting`
