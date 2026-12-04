# Ante Delta Prototype 1.2 pre-fix desktop defect report

This report records the reviewed baseline before any application component or stylesheet was modified for Prototype 1.2.

## Coverage

- 17 routes
- Physical resolutions: 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440
- Zoom-equivalent conditions: 100%, 110%, 125%
- 306 screenshots in `artifacts/desktop-integrity/baseline/screenshots`
- Automated checks: horizontal overflow, card containment, sibling overlap, chart and axis clipping, tooltip viewport containment, grid integrity, and fixed/sticky obstruction

Browser zoom equivalence was modeled by dividing the CSS layout viewport by the zoom factor and applying the same factor as device scale, preserving the requested physical screenshot dimensions.

## Confirmed defects

### D-01 — Home forecast context truncates at mid-width desktop layouts

- Route: `/`
- Category: clipped content / broken responsive composition
- Affected effective layout widths: approximately 1200–1499 CSS pixels. Confirmed in the matrix at 1280×720/100%, 1366×768/100–110%, 1440×900/100–110%, and 1536×864/110–125%.
- Evidence: `artifacts/desktop-integrity/baseline/screenshots/home/1280x720@100.png`
- Observation: the hero remains beside the executive rail while its context strip keeps three columns. “10.6% utilization” and its supporting text are visibly ellipsized even though the adjacent layout has room to reflow.
- Preferred fix: make the shared forecast-context composition switch to two columns earlier, with the third item spanning the row.

### D-02 — Data command bar truncates its final tabs at constrained desktop widths

- Routes: `/data/`, `/activity/`
- Category: clipped control / broken toolbar
- Affected effective layout widths: below approximately 1400 CSS pixels. The narrowest confirmed case is 1280×720 at the 125% zoom equivalent (1024×576 CSS layout viewport).
- Evidence: `artifacts/desktop-integrity/baseline/screenshots/data/1280x720@125.png`
- Observation: the fixed-width search control competes with the tab strip. Activity and Recurring progressively lose their labels inside a scrollbar-hidden region.
- Preferred fix: let the shared Data command bar stack its search control below the tabs before the tab strip must scroll.

### D-03 — Model summary grid leaves empty cells at its two-column breakpoint

- Route: `/model/`
- Category: broken grid
- Affected effective layout widths: 901–1180 CSS pixels, including 1280×720/110–125%, 1366×768/125%, and 1440×900/125%.
- Evidence: `artifacts/desktop-integrity/baseline/screenshots/model/1280x720@125.png`
- Observation: source order places the full-width input strip between the confidence and error cards. The error card then starts a new row in the first column, leaving two conspicuous empty half-width cells.
- Preferred fix: explicitly place the confidence and error summaries together in row one and the input strip across row two, then reset placement for the one-column breakpoint.

### D-04 — Plan comparison status chips extend beyond their clipped table

- Routes: `/plan/`, `/planner/`
- Category: card containment / broken responsive grid
- Affected effective layout widths: below approximately 1500 CSS pixels while the lower comparison area remains in two columns.
- Evidence: `artifacts/desktop-integrity/baseline/screenshots/plan/1366x768@100.png`
- Observation: the scenario table's four-column rows retain their intrinsic status-chip width inside a half-width card. The chip extends past the table edge and is visibly cut off by the table's rounded overflow boundary.
- Preferred fix: stack the shared lower Planner grid before either card becomes too narrow for its internal comparison rows.

## Route-by-route review

| Route | Pre-fix result |
| --- | --- |
| `/` | D-01 confirmed. No document overflow, card escape, chart/axis clipping, or sticky obstruction. |
| `/accounts/` | No desktop-integrity defect confirmed. |
| `/actions/` | No desktop-integrity defect confirmed. |
| `/activity/` | D-02 confirmed through the shared Data command bar. |
| `/cash-flow/` | No desktop-integrity defect confirmed. Tooltip observations were caused by the test hover scrolling the chart only minimally; centered-chart review stayed in viewport. |
| `/data/` | D-02 confirmed. |
| `/forecast/` | No desktop-integrity defect confirmed. Same tooltip audit note as `/cash-flow/`. |
| `/model/` | D-03 confirmed. |
| `/more/` | No desktop-integrity defect confirmed. |
| `/obligations/` | No desktop-integrity defect confirmed. |
| `/obligations/rent/` | No desktop-integrity defect confirmed. |
| `/plan/` | D-04 confirmed. Inline text-box measurements for deliberately ellipsized payment-order labels were rejected as false positives. |
| `/planner/` | D-04 confirmed through the shared Plan composition. |
| `/reports/` | No desktop-integrity defect confirmed. Tooltips remained within the viewport when each chart was centered before interaction. |
| `/settings/` | No desktop-integrity defect confirmed. |
| `/settings/notifications/` | No desktop-integrity defect confirmed. |
| `/settings/security/` | No desktop-integrity defect confirmed. |

## Audit notes

- The raw automated report also counted ordinary CSS line-box metrics as text clipping and treated the fixed sidebar as an obstruction without testing horizontal intersection. Those observations were rejected during screenshot review and the test logic will be corrected before final verification.
- Next.js development indicators visible in a few baseline screenshots are test-environment overlays, not Ante Delta UI.
- The development server emitted an existing hydration precision warning for calculated bar widths. It does not change the reviewed layout and is outside this desktop-integrity change because financial calculation paths must remain untouched.
