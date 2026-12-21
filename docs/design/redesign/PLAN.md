# Console redesign plan

Branch `redesign` (worktree `.wt/redesign`). Local only until the owner says push.

## Base look (decided 2026-12-15)

The sign-in page, look B: `console/ui/plane/src/signin.css`.

- Type: Inter for Latin, Vazirmatn for Persian, both local files.
- Sizes: 13 / 14 / 20 / 24 px. Line heights are even pixels only (20, 24, 32).
- Spacing: 4 / 8 / 12 / 16 / 24 / 32.
- Controls are 40px high on desktop and 44px on phones. Radii: control 8, card 12, small chip 6.
- Card: `0 0 0 1px line-1`, a soft drop shadow, and in dark mode a 1px inset highlight on top.
- One accent colour, taken from the brand. Every focus state uses a 3px accent-soft ring.
- Optical rule: Persian text next to an icon or inside a box gets `top: round(-0.14em, 1px)`. Measure it on real words at 1x and 2x and compare with English (`e2e/lib/ink.ts textOffsets`).
- Motion: 140ms for quick changes, 220–240ms for enter animations. Height changes animate. Reduced motion turns all of it off.

## Problems seen on the shell, the home page and the players page (fa, light and dark, 1440 and 390)

1. Home KPI cards: the number is the smallest thing on the card. A Persian zero at 14px bold reads as a dot. The value has to be the biggest text (24px, tabular digits).
2. Home: «زنده» shows twice, in the top bar and next to the page title.
3. Home: the card-settings button floats alone on the far side of the section title.
4. «نیاز به رسیدگی»: the whole block is tinted green. A heavy tint for one item.
5. Players: a card nested inside the page under tabs. The title and description sit inside the card, and a lone ⋮ button sits in the corner.
6. Players: the pager buttons are small and outlined in blue, a second accent colour. The pager is far away from the table it controls.
7. Players: row action buttons are boxed ⋮ on every row. The system row shows «core» in the action column.
8. Players: the header row and the cells use different alignments and weights. The toggle row sits between search and table with no grouping.
9. Top bar: nine controls (Unity package, front guide, live, language, calendar, theme, settings, account), all with the same weight.
10. Sidebar: the active item, the hover state and the badge «۱» use different shapes. The rail and the sidebar both show the same section icons.

## Order

1. Kit, in `console/ui/plane/src/kit.css`, with the numbers above:
   - Page header
   - Card
   - Toolbar (search, filters, actions)
   - Table, with stacked cards on phones
   - Pager
   - KPI tile
   - Notice
   - Empty state
   - Tag / badge
   - Button set
   - Field set
   - Switch
   - Dialog
   - Tabs
2. Gate: a unit test that fails on classes outside the kit and on raw px values outside the scale. Also an e2e state matrix plus ink checks for each kit part.
3. Shell: top bar (fewer controls, clear priority), sidebar, rail.
4. Home.
5. The 20 native Nakama pages, rebuilt on `console.proto` with the kit.
6. Our own pages, one area at a time, with a before and after screenshot each (285 routes in `audit/results.json`).
