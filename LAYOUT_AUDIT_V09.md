# Ante Delta v0.9 layout audit

This pass standardizes spacing, sizing, and responsive behavior across the prototype.

## Main corrections

- Unified desktop and mobile content gutters.
- Unified card radii, section gaps, and primary card padding.
- Removed negative chart and expanded-row margins that could clip or overlap content.
- Increased Y-axis label space and reduced detailed chart height.
- Disabled the Recharts accessibility focus layer that produced a black browser outline, while retaining a text alternative.
- Detailed forecast now shows one selected scenario at a time so comparison paths do not compress the principal forecast.
- Added clean separation between chart, selected event, legend, and explanation.
- Converted the payment sequence from an overflowing horizontal chain to responsive numbered priority tiles.
- Reduced Planner projection height and tightened payment rows.
- Normalized account and obligation row heights.
- Added tablet and mobile overrides for selected-event rows and priority tiles.

## Validation

- `npm run lint`
- `npm run build`

Both pass for the static Next.js export.
