---
name: ag-dev
description: Use BEFORE writing or changing any code that touches AG Grid, AG Charts or AG Studio - including adding or configuring columns, themes, styling (including migrating from Legacy Themes to the Theming API), cell rendering, data or any grid/chart feature, fixing bugs or debugging behaviour in an app that uses them (even when the request does not mention the grid or chart by name), and when planning such work. Grounds the code in the APIs that exist in the version in use, instead of recalled ones.
---

## Be aware of the AG products in use, and their versions and wrapper framework

Products in use may be obvious from the context, if not it can be determined from the package that features are imported from:

- `grid` packages start @ag-grid- or ag-grid-
- `charts` packages start ag-charts-
- `studio` package is ag-studio or starts ag-studio-

{product} below refers to grid, charts or studio.

Versions can be determined from project's package.json or by reading the installed library's package.json inside node_modules

Framework is `react`, `vue`, `angular` if using those frameworks, `javascript` for Vanilla JS apps or for apps on any other framework (e.g. Svelte, Solid).

## For package version updates, use the ag-update skill

This skill ships with a sibling skill, "ag-update". Delegate to it when asked to update grid, charts or studio packages.

## Prefer the purpose-built feature over a general-purpose primitive

Where the product ships a dedicated feature for what you are building, use it. Projects use AG Grid specifically because it ships many features that are extensively tested to work well in any combination. Prefer built-in features to writing custom code that produces the same visible result. For example, prefer AG Grid's built-in Excel and CSV export to a hand-rolled solution, to ensure that it works as expected with sorting, filtering, localisation etc.

"The primitive renders the right value" is not a reason to reject the built-in feature. Neither is the feature being unfamiliar to you: your training data lags the current version, when deciding how to use a built-in feature consult the appropriate docs for your version.

**Check before you implement, not after.** Before building a requested capability out of a primitive, scan `references/{product}/documentation-index.md` for a slug describing that capability and read the page if one plausibly matches. For Enterprise features, follow the module-registration guidance in the product recommendations.

## Consult the docs

When writing code you will encounter two problems:

1. Your training data contains many deprecated and removed APIs and package names and does not have newer APIs.
2. APIs have non-obvious edge cases and interactions with other features.

The solution to both of these is to consult the documentation. When deciding how to use the API, always check the appropriate docs pages. These will document any edge cases, prerequisites and side effects of using an API. Review these carefully and take them into account.

To find the correct docs URL for the version in use, load `references/{product}/documentation-index.md` and follow the instructions in that file.

Locate the features you are working with in the documentation index and select enough pages to cover all related information. Include features already configured in the code you are changing, not just the feature you are adding. When working at the intersection of two features eg aggregation of grouped data, approach the docs from both ends - aggregation pages and grouping pages - to ensure you find any documented edge cases. Check the documentation index for appropriate sibling pages.

Relevant facts are often scattered across many pages, and most of each page is irrelevant to your task. If you can start a subagent on a cheaper model, delegate the reading to it: give it the docs URLs you selected and criteria for what to extract, and ask it to extract *verbatim segments* not summaries - use wide criteria that do not require judgement. The goal is to exclude the definitely irrelevant 80%, not perfect accuracy; if in doubt the subagent should include sections, and it is acceptable to include whole pages if it is all relevant. Reading this way is cheap, so select pages generously.

## Load product-specific recommendations

`references/{product}/recommendations.md` contains specific advice for each product including known LLM failure modes and key APIs that have changed between versions. Load it and take it into account when developing.

### Testing advice

When writing tests, follow the advice in the product-specific recommendations document.

### Review after building

The recommendations.md files contain many specific rules. Even frontier models sometimes fail to follow all of them. When you finish writing code, explicitly review the code against the recommendations to ensure compliance.
