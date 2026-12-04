# Ante Delta Prototype 1.2 final desktop integrity audit

Generated from 306 route/viewport/zoom combinations (17 routes × 6 desktop resolutions × 3 zoom conditions).

Browser zoom equivalence is modeled by reducing the CSS layout viewport by the zoom factor while increasing device scale factor, preserving the requested physical screenshot dimensions.

Screenshots: `artifacts/desktop-integrity/final/screenshots`

## Matrix

- Resolutions: 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440
- Zoom conditions: 100%, 110%, 125%
- Routes: /, /accounts/, /actions/, /activity/, /cash-flow/, /data/, /forecast/, /model/, /more/, /obligations/, /obligations/rent/, /plan/, /planner/, /reports/, /settings/, /settings/notifications/, /settings/security/

## Route summary

| Route | Findings | Categories |
| --- | ---: | --- |
| / | 0 | None detected |
| /accounts/ | 0 | None detected |
| /actions/ | 0 | None detected |
| /activity/ | 0 | None detected |
| /cash-flow/ | 0 | None detected |
| /data/ | 0 | None detected |
| /forecast/ | 0 | None detected |
| /model/ | 0 | None detected |
| /more/ | 0 | None detected |
| /obligations/ | 0 | None detected |
| /obligations/rent/ | 0 | None detected |
| /plan/ | 0 | None detected |
| /planner/ | 0 | None detected |
| /reports/ | 0 | None detected |
| /settings/ | 0 | None detected |
| /settings/notifications/ | 0 | None detected |
| /settings/security/ | 0 | None detected |

## Route-by-route findings

### /

No automated desktop-integrity defect detected in the tested matrix.

### /accounts/

No automated desktop-integrity defect detected in the tested matrix.

### /actions/

No automated desktop-integrity defect detected in the tested matrix.

### /activity/

No automated desktop-integrity defect detected in the tested matrix.

### /cash-flow/

No automated desktop-integrity defect detected in the tested matrix.

### /data/

No automated desktop-integrity defect detected in the tested matrix.

### /forecast/

No automated desktop-integrity defect detected in the tested matrix.

### /model/

No automated desktop-integrity defect detected in the tested matrix.

### /more/

No automated desktop-integrity defect detected in the tested matrix.

### /obligations/

No automated desktop-integrity defect detected in the tested matrix.

### /obligations/rent/

No automated desktop-integrity defect detected in the tested matrix.

### /plan/

No automated desktop-integrity defect detected in the tested matrix.

### /planner/

No automated desktop-integrity defect detected in the tested matrix.

### /reports/

No automated desktop-integrity defect detected in the tested matrix.

### /settings/

No automated desktop-integrity defect detected in the tested matrix.

### /settings/notifications/

No automated desktop-integrity defect detected in the tested matrix.

### /settings/security/

No automated desktop-integrity defect detected in the tested matrix.

## Prototype 1.2.1 D-04 regression correction

The original Prototype 1.2 final audit incorrectly marked D-04 as resolved. A real Windows Microsoft Edge capture of `/plan/` at approximately 1536px wide showed the right side of all three Decision Comparison status chips clipped by `.scenario-comparison-table`, including both `Current with manageable cost` labels and `Protected plan`.

### Why the viewport breakpoint was insufficient

The previous fix relied on the outer `.planner-v1-grid` changing from two columns to one below a 1499px viewport breakpoint. Just above that breakpoint, the comparison card could remain in a half-width column even when its own usable inline size was too small for the row's four columns. The card width also varies independently of the viewport because of the sidebar, main-content padding, scrollbar width, browser zoom, neighboring-card allocation, and Windows Segoe UI font metrics. A viewport threshold therefore could not reliably describe when this component needed to reflow.

### Why the original audit missed the clipping

The generic clipping-container detector compared a descendant element's layout rectangle with the nearest hidden/clip ancestor. In the audit environment, the status-chip element itself fit inside the table by a narrow margin, so that geometry check returned no finding. It did not specifically validate the rendered text range, the chip's intrinsic `scrollWidth`, overlap with the adjacent lowest-cash and utilization cells, or row-level horizontal scrolling. Those omissions allowed a font-metric-dependent clipping regression to pass.

### Component-width fix

`.scenario-comparison-card` is now an inline-size query container. When its content width is 720px or less, `.scenario-comparison-row` keeps the scenario name, lowest cash, and utilization in the first row and moves the complete status chip to a full-width second row. The outer planner grid remains two columns when that composition is useful, while the existing viewport behavior can still stack the cards when appropriate. No status text, financial value, recommendation, route, or brand styling was changed.

### Exact regression coverage and result

The focused Playwright test runs `/plan/` and `/planner/` at:

- 1440x900 at 100%
- 1536x864 at 100%
- 1600x900 at 100%
- 1680x1050 at 100%
- 1920x1080 at 100%
- 1536x864 at 110%
- 1536x864 at 125%

On Windows, the test launches the installed Microsoft Edge channel and forces Windows-like Segoe UI metrics. For every `.scenario-comparison-row .status-chip`, it verifies the exact application label, containment within both the nearest clipping ancestor and `.scenario-comparison-table`, `scrollWidth <= clientWidth + 2px`, rendered text-range containment, absence of ellipsis, no overlap with the lowest-cash or utilization cells, and no row-level horizontal scrolling.

The complete 306-case desktop matrix and all 14 focused route/viewport/zoom cases passed. The focused run produced 14 full-page screenshots and 14 table crops in `artifacts/desktop-integrity/final/scenario-comparison-edge`. Manual review confirmed the complete `Current with manageable cost` and `Protected plan` labels are visibly present inside the rounded table boundary in every focused screenshot, including both 1536x864 at 100% Edge reproductions. D-04 is resolved for this tested matrix.
