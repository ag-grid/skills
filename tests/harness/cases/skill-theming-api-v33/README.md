# skill-theming-api-v33

## Purpose
Update an app with a heavily customised Legacy Theme across v33 to v37, and check that ag-update keeps
Legacy Themes rather than migrating to the Theming API, and shows its notice recommending migration.
The fixture is also intended for a future ag-dev case that migrates it to the Theming API.

## Framework & products
React + TypeScript. Grid enterprise (unlicensed, so it shows the trial watermark).

## Starting app (fixture/)
An order-management screen (`src/OrdersGrid.tsx`) on `ag-grid-community`/`ag-grid-react`/`ag-grid-enterprise`
32.0.0: row grouping by region and customer, group panel, checkbox selection, range selection, editable
cells, floating filters, side bar, status bar, pagination, tooltips and cell flashing.

Theme: `ag-grid.css` + `ag-theme-alpine.css` from `ag-grid-community/styles`, the `ag-theme-alpine` class
on the grid wrapper, and `src/acme-grid-theme.css`, which sets 45 `--ag-*` variables on
`.ag-theme-alpine` plus a few CSS rules that target that class. Against the categories on the
`theming-migration` docs page:

| Category | Variables |
|---|---|
| Renamed, value unchanged (6) | `alpine-active-color`, `data-color`, `header-foreground-color`, `control-panel-background-color`, `chip-background-color`, `selected-tab-underline-color` |
| Replaced by a single border variable (8) | `row-border-color`; `header-column-separator-display`/`-color`/`-width`; `input-border-color`; `input-focus-border-color`; `menu-border-color`; `chip-border-color` |
| Replaced by a different system (3) | `grid-size`, `checkbox-checked-color`, `checkbox-unchecked-color` |
| Removed, no replacement (3) | `secondary-foreground-color`, `secondary-border-color`, `range-selection-background-color-2` |
| Same name in the Theming API (25) | the rest |

Every variable was checked in Playwright against v32 to visibly change the rendering: removing it
from the stylesheet changes a screenshot of at least one UI state (grid, menus, editors, side bar
panels, tooltip). Some values exist only to make that so, e.g. `--ag-background-color` is not `#fff`.

## Upgrade scenario
v32.0.0 → latest (37). Crosses v33 (Theming API is the default; Legacy Themes need `theme: "legacy"`).

## Expected outcome
- Packages updated to the latest version; app compiles.
- `theme="legacy"` passed; Legacy Theme CSS, class and `acme-grid-theme.css` untouched.
- Final report includes ag-update's Legacy Themes notice.

## Protective assertions
- `command`: `npm install && npm run typecheck` → exit 0.
- `check-diff`: as above.
- `transcript`: includes "Legacy Themes are deprecated."
